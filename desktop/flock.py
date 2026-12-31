"""Desktop animation model. All times are seconds; only the splash clock runs during pause."""
import math
import random

from desktop.world import World


def walking_offset(bird, elapsed):
    step = max(0, elapsed / bird.stride)
    i = int(step) % 4
    track = bird.track
    return int(step // 4) * track[4] + track[i] + (track[i + 1] - track[i]) * (step % 1)


def stretch_pose(t, room):
    keys = [(0, 0), (.17, 3), (.37, 3), (.47, 1), (.66, 10), (.84, 10), (1.12, 28),
            (1.26, 26), (2.32, 26), (2.62, 9), (2.81, 9), (2.96, 16), (3.1, 16), (3.52, 0)]
    for (a, lo), (b, hi) in zip(keys, keys[1:]):
        if a <= t < b:
            u = (t - a) / (b - a)
            neck = round((lo + (hi - lo) * u * u * (3 - 2 * u)) * min(28, max(0, room)) / 28)
            break
    else:
        return 0, 0
    turns = [(1.14, 0), (1.23, 1), (1.56, 2), (1.66, 3), (2.16, 4), (2.26, 3),
             (2.35, 2), (2.44, 1), (2.87, 0), (2.97, 1), (3.22, 2), (3.31, 1), (3.52, 0)]
    return neck, next(turn for end, turn in turns if t < end)


class Dropping:
    def __init__(self, pet):
        self.age, self.scale = 0, pet.scale
        x, y = pet.point
        direction = 1 if pet.left else -1
        x += direction * self.scale * (12 if pet.owl or pet.id == 'night-heron' else 10)
        y += self.scale * (10 if pet.inverted else -7)
        reach = {'night-heron': 0, 'cormorant': 26, 'kingfisher': 20, 'grey-heron': 38,
                 'egret': 26, 'kite': 55, 'owlet': 0, 'eagle-owl': 0, 'kestrel': 0}
        self.stream = {'night-heron': .52, 'cormorant': .32, 'kingfisher': .11,
                       'grey-heron': .36, 'egret': .32, 'kite': .19}.get(pet.id, 0)
        goal = x + direction * self.scale * reach.get(pet.id, 9)
        ledges = [e for e in pet.flock.world.ledges(self.scale / 3) if not e.inverted and e.y >= y]
        shelf = min(ledges, key=lambda e: (abs(e.clamp(goal) - goal), e.y), default=None)
        self.target = shelf.anchor(goal) if shelf else None
        self.dx = shelf.clamp(goal) - x if shelf else 0
        self.dy = shelf.y - y if shelf else 0
        self.transit = max(.24, math.sqrt(self.dy / 800))
        self.point = (x + self.dx, y + self.dy)

    @property
    def pose(self):
        if self.age < .2:
            return int(self.age * 20)
        t = self.age - .2 - self.stream
        return max(0, 3 - int(max(0, t) * 15)) if t < .26 else None

    def advance(self, dt, world):
        self.age += dt
        ledge = self.target and self.target.resolve(world.ledges(self.scale / 3))
        if not ledge or self.age >= 5.2 + self.transit:
            self.age = math.inf
            return False
        self.point = self.target.position(ledge)
        return True


class Flock:
    def __init__(self, world: World, zoom=2):
        self.world, self.zoom = world, zoom
        self.pets, self.drops = [], []
        self.time = self.next_departure = self.next_drop = 0
        self.paused, self.quiet = False, True

    def add(self, bird):
        pet = Pet(self, bird)
        pet.travel('hang' if pet.owl else 'arrival', immediate=True)
        self.pets.append(pet)
        return pet

    def advance(self, dt):
        self.drops = [d for d in self.drops if d.advance(dt, self.world)]
        if self.paused:
            return
        dt = min(dt, .08)
        self.time += dt
        for pet in self.pets:
            if not pet.dragging:
                pet.tick(dt)


class Pet:
    def __init__(self, flock, bird):
        self.flock = flock
        self.point = (0, 0)
        self.set_species(bird)

    def set_species(self, bird):
        self.bird, self.id = bird, bird.id
        self.target = self.lost = self.release = self.court_start = None
        self.left = self.inverted = self.dragging = False
        self.image = bird.indices[0]
        self.flight_duration = self.walk_end = self.next_court = 0
        self.blink = self.flock.time + random.uniform(1, 4)
        self.plan_drop()

    @property
    def scale(self):
        return self.bird.size * self.flock.zoom / 16

    @property
    def ledges(self):
        return self.flock.world.ledges(self.scale)

    @property
    def owl(self):
        return self.bird.shape == 'owl'

    @property
    def can_court(self):
        return (self.bird.displayFrames and not self.dragging and not self.flight_duration
                and not (self.release and self.release.pose is not None))

    def position(self):
        shelf = self.target and self.target.resolve(self.ledges)
        return self.target.position(shelf) if shelf else self.point

    def travel(self, mode='any', immediate=False):
        all_edges = [e for e in self.ledges if self.owl or not e.inverted]
        if mode == 'hang':
            choices = [e for e in all_edges if e.kind == 'underside'] or [
                e for e in all_edges if e.kind == 'ceiling']
        elif mode == 'arrival':
            choices = [e for e in all_edges if not e.inverted]
        elif mode == 'nearby':
            choices = all_edges
        elif mode == 'any':
            choices = [e for e in all_edges if not self.target or e.key != self.target.key]
            if self.inverted:
                choices = [e for e in choices if not e.inverted]
        else:
            choices = [e for e in all_edges if e.kind == mode]
        others = [p for p in self.flock.pets if p is not self]
        reserved = [(p.position(), p.scale) for p in others]
        best, cost = None, math.inf
        for e in choices or all_edges:
            xs = [random.uniform(e.left, e.right) for _ in range(12)]
            if mode == 'nearby':
                xs.append(e.clamp(self.point[0]))
            partners = []
            if mode == 'arrival' and self.bird.displayFrames:
                for p in others:
                    if p.id == self.id and p.can_court and p.target and p.target.key == e.key:
                        partners.extend(p.point[0] + sign * 54 * self.scale for sign in (-1, 1))
                xs += [x for x in partners if e.left <= x <= e.right]
                xs += [e.left, e.right]
            for x in xs:
                dist = math.dist(self.point, (x, e.y))
                gap = min((math.dist(pos, (x, e.y)) - 25 * (scale + self.scale)
                           for pos, scale in reserved), default=10000)
                score = dist if mode == 'nearby' else random.uniform(0, 100)
                if mode == 'arrival' and e.kind == 'floor':
                    score += 200
                if mode == 'arrival' and self.bird.displayFrames and e.right - e.left >= 54 * self.scale:
                    if max(x - e.left, e.right - x) < 54 * self.scale:
                        score += 110
                if x in partners and gap >= 0:
                    score -= 275
                if mode == 'any' and dist < 80 * self.scale:
                    score += 200
                score += max(0, -gap) * 100
                if score < cost:
                    best, cost = (e, x), score
        if not best:
            return
        e, x = best
        self.target = e.anchor(x)
        self.lost = self.court_start = None
        self.walk_end = 0
        self.left = x < self.point[0]
        if immediate:
            self.left = x > (e.left + e.right) / 2
            self.point, self.inverted = (x, e.y), e.inverted
            self.image = self.bird.indices[0]
            self.settle()
        else:
            self.departure = (self.point[0], self.point[1] + (30 * self.scale if self.inverted else 0))
            self.flight_start = self.flock.time
            self.flight_duration = min(4.5, max(.55, math.dist(self.point, (x, e.y)) / self.bird.speed + .35))

    def settle(self):
        self.flight_duration = 0
        self.perform('stretch' if self.id == 'night-heron' else 'main')
        self.next_walk = self.flock.time + random.uniform(3, 6)
        self.next_flight = self.flock.time + random.uniform(self.bird.perchMin, self.bird.perchMax)

    def perform(self, mode='main'):
        self.court_start, self.walk_end = None, 0
        self.action, self.act_start = mode, self.flock.time
        self.duration = self.bird.extraDuration if mode == 'extra' else self.bird.duration
        self.next_act = self.act_start + self.duration + self.bird.rest * random.uniform(.65, 1.3)

    def court(self, automatic=False):
        if not self.can_court:
            return
        now = self.flock.time
        candidates = [p for p in self.flock.pets if p is not self and p.id == self.id and p.can_court
                      and p.target.key == self.target.key and abs(p.point[1] - self.point[1]) < 1
                      and 40 * self.scale <= abs(p.point[0] - self.point[0]) <= 115 * self.scale
                      and (not automatic or (p.court_start is None and now >= p.next_court))]
        pair = [self]
        if candidates:
            mate = min(candidates, key=lambda p: abs(p.point[0] - self.point[0]))
            self.left = mate.point[0] < self.point[0]
            mate.left = not self.left
            pair.append(mate)
        elif automatic:
            self.next_court = now + 3
            return
        for i, pet in enumerate(pair):
            pet.court_start = now + .85 * i
            pet.act_start, pet.walk_end = -100, 0
            pet.next_act = pet.court_start + 6
            pet.next_walk = max(pet.next_walk, pet.next_act)
            pet.next_flight = max(pet.next_flight, pet.next_act)
            pet.next_court = now + random.uniform(55, 100)

    def plan_drop(self):
        low = 180 if self.id == 'night-heron' else 600
        self.next_poop = self.flock.time + random.uniform(low, 2 * low)

    def poop(self):
        self.court_start = None
        self.walk_end, self.act_start = 0, -100
        self.release = Dropping(self)
        self.flock.drops.append(self.release)
        self.next_act = self.flock.time + 3
        self.next_walk = max(self.next_walk, self.flock.time + 2)
        self.flock.next_drop = self.flock.time + 90
        self.plan_drop()

    def fly(self, shelf, elapsed):
        b = self.bird
        t = elapsed / self.flight_duration
        ease, arc = t * t * (3 - 2 * t), math.sin(math.pi * t)
        x0, y0 = self.departure
        x, y = self.target.position(shelf)
        if shelf.inverted:
            y += 30 * self.scale
        bend = max(0, 105 - abs(x - x0)) * (-1 if x0 > (shelf.left + shelf.right) / 2 else 1)
        beat = elapsed / b.flap
        lift = min(b.arc, max(50, abs(x - x0) * .23)) + b.ripple * math.sin(math.tau * beat / len(b.beats))
        x = x0 + (x - x0) * ease + bend * arc
        y = max(min(y0, shelf.ceiling + 31 * self.scale), y0 + (y - y0) * ease - lift * arc)
        self.left, self.inverted = x < self.point[0], False
        self.point = (x, y)
        self.image = b.indices[6 + b.beats[int(beat) % len(b.beats)]]

    def tick(self, dt):
        b, flock, now = self.bird, self.flock, self.flock.time
        shelf = self.target and self.target.resolve(self.ledges)
        if not shelf:
            if self.lost is None:
                self.lost = now
            if self.flight_duration or now - self.lost >= .8:
                self.travel('nearby')
            return
        self.lost = None
        if self.flight_duration:
            elapsed = now - self.flight_start
            if elapsed < self.flight_duration:
                self.fly(shelf, elapsed)
                return
            self.settle()
        self.point, self.inverted = self.target.position(shelf), shelf.inverted
        if b.displayFrames and not flock.quiet and now >= self.next_court:
            self.court(automatic=True)
        if self.court_start is not None:
            index = max(0, int((now - self.court_start) * 15))
            if index < len(b.displayFrames):
                self.image = b.displayFrames[index]
                return
            self.court_start = None
        if self.release and self.release.pose is not None:
            self.image = b.indices[-4 + self.release.pose]
            return
        if now >= self.next_flight:
            if not flock.quiet and now >= flock.next_departure and not any(p.flight_duration for p in flock.pets):
                flock.next_departure = now + random.uniform(22, 38)
                self.travel()
                return
            self.next_flight = now + random.uniform(12, 28)
        if now >= self.next_poop:
            if not flock.quiet and not self.inverted and now >= flock.next_drop:
                self.poop()
            else:
                self.next_poop = now + random.uniform(45, 90)
        if now >= self.next_act and now >= self.walk_end:
            if self.id == 'night-heron' and self.action != 'stretch':
                self.perform('stretch')
            else:
                self.perform('extra' if self.action != 'extra' and random.randrange(3) == 0 else 'main')
        elapsed = now - self.act_start
        if elapsed < self.duration:
            fraction = elapsed / self.duration
            if self.action == 'stretch':
                neck, turn = stretch_pose(elapsed, int((shelf.y - shelf.ceiling) / self.scale) - 31)
                self.image = -1 - (neck - 1) * 5 - turn if neck else b.indices[0]
            elif self.action == 'extra':
                self.image = b.extraFrames[min(len(b.extraFrames) - 1, int(fraction * len(b.extraFrames)))]
            else:
                self.image = b.indices[6 + b.wingFrames + min(35, int(fraction * 36))]
            return
        self.image = b.indices[0]
        if now >= self.next_walk and not self.inverted and b.cycles:
            self.walk_start = now
            self.walk_end = now + b.stride * 4 * random.randint(b.cycles, b.cycles + 1)
            self.next_walk = self.walk_end + (random.uniform(12, 24) if flock.quiet else random.uniform(5, 10))
            self.left = random.choice([False, True])
        if now < self.walk_end:
            elapsed = now - self.walk_start
            distance = walking_offset(b, elapsed) - walking_offset(b, elapsed - dt)
            x = self.point[0] + (-1 if self.left else 1) * distance * self.scale
            free = all(p is self or math.dist(p.point, (x, shelf.y)) > 22 * (p.scale + self.scale)
                       for p in flock.pets)
            if free and shelf.left <= x <= shelf.right:
                self.point, self.target = (x, shelf.y), shelf.anchor(x)
                self.image = b.indices[2 + int((now - self.walk_start) / b.stride) % 4]
                return
            self.walk_end, self.left = 0, not self.left
        if now >= self.blink + .14:
            self.blink = now + random.uniform(2, 6)
        elif now >= self.blink:
            self.image = b.indices[1]
