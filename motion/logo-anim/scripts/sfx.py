"""Synthesises the sound effects of the logo animation (48 kHz mono WAV). No samples, no licences."""
import math, random, struct, wave, os
SR = 48000
random.seed(7)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'sfx')

def save(name, samples, gain=0.9):
    peak = max(1e-9, max(abs(s) for s in samples))
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s / peak * gain)) * 32767)) for s in samples))

def env(i, n, attack, release):
    t = i / SR; d = n / SR
    a = min(1, t / attack) if attack else 1
    r = min(1, (d - t) / release) if release else 1
    return max(0, a) * max(0, r)

def whoosh(dur=0.75, up=True):
    n = int(SR * dur); out = []; lp = bp = 0.0
    for i in range(n):
        x = i / n
        f = 300 + 3200 * (x if up else 1 - x) ** 1.5  # sweeping filter
        a = 2 * math.pi * f / SR / (1 + 2 * math.pi * f / SR)
        noise = random.uniform(-1, 1)
        lp += a * (noise - lp); bp += a * (lp - bp)
        out.append((lp - bp) * math.sin(math.pi * x) ** 1.6)
    return out

def impact(dur=0.9):
    n = int(SR * dur); out = []; ph = 0.0
    for i in range(n):
        t = i / SR
        f = 40 + 110 * math.exp(-t * 14)
        ph += 2 * math.pi * f / SR
        body = math.sin(ph) * math.exp(-t * 4.5)
        click = random.uniform(-1, 1) * math.exp(-t * 90) * 0.6
        out.append(body + click)
    return out

def shimmer(dur=1.6, base=(2093, 2637, 3136, 4186)):
    n = int(SR * dur); out = []
    for i in range(n):
        t = i / SR
        s = sum(math.sin(2 * math.pi * f * t + k) * math.exp(-t * (2.5 + k)) for k, f in enumerate(base))
        out.append(s * (0.75 + 0.25 * math.sin(2 * math.pi * 7 * t)) * env(i, n, 0.01, 0.3))
    return out

def tick(dur=0.05, f=1800):
    n = int(SR * dur)
    return [math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * 120) + random.uniform(-1, 1) * math.exp(-i / SR * 400) * 0.4 for i in range(n)]

def bell(dur=2.2, f0=880):
    n = int(SR * dur); parts = ((1, 1, 1.2), (2.0, 0.5, 1.8), (2.76, 0.35, 2.6), (5.4, 0.2, 4))
    return [sum(a * math.sin(2 * math.pi * f0 * m * i / SR) * math.exp(-i / SR * d) for m, a, d in parts) * env(i, n, 0.003, 0.2) for i in range(n)]

def pop(dur=0.09, f1=520, f2=980):
    n = int(SR * dur); out = []; ph = 0.0
    for i in range(n):
        x = i / n; ph += 2 * math.pi * (f1 + (f2 - f1) * x) / SR
        out.append(math.sin(ph) * math.sin(math.pi * x) ** 0.6)
    return out

def drone(dur=14.5):
    n = int(SR * dur); out = []
    for i in range(n):
        t = i / SR
        s = (math.sin(2 * math.pi * 55 * t) * 0.6 + math.sin(2 * math.pi * 82.4 * t) * 0.35
             + math.sin(2 * math.pi * 110 * t + math.sin(2 * math.pi * 0.25 * t)) * 0.25)
        out.append(s * env(i, n, 2.5, 2.0))
    return out

def spin_ticks(dur=2.6, count=22):
    """The bottle spinning: fast ticks that slow down until it stops."""
    n = int(SR * dur); out = [0.0] * n; t1 = tick()
    for k in range(count):
        x = k / (count - 1)
        start = int(n * (1 - (1 - x) ** 2.2))  # ease-out spacing
        for j, v in enumerate(t1):
            if start + j < n: out[start + j] += v * (0.55 + 0.45 * x)
    return out

os.makedirs(OUT, exist_ok=True)
save('whoosh-down.wav', whoosh(up=False), 0.8)
save('whoosh-up.wav', whoosh(up=True), 0.8)
save('impact.wav', impact(), 0.95)
save('shimmer.wav', shimmer(), 0.55)
save('spin.wav', spin_ticks(), 0.6)
save('bell.wav', bell(), 0.7)
save('pop.wav', pop(), 0.5)
save('drone.wav', drone(), 0.35)
save('whoosh-soft.wav', whoosh(0.5, True), 0.45)
print('ok')
