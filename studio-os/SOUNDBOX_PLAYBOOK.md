# Soundbox (Mirli) Playbook: Sound Design & Film Scoring Operator Manual

> High-leverage operational field guide extracted from *Designing Sound* (Farnell), *Producing Great Sound for Film and Video* (Rose), *Complete Guide to Film Scoring* (Berklee/Davis), *On the Track* (Karlin/Wright), and SpaceStudio production standards, tailored for **Soundbox (Mirli)** + **Earshot** + **FFmpeg**.

> **HARD GATE 4 PREREQUISITE (`ERR-015`):** Sound design, SFX, and music **ALWAYS** come in **Gate 4 — strictly AFTER Gate 2 visual stills analysis AND Gate 3 1st cut draft video + locked VO attached (`*_draft_v1_vo.mp4`) review**. Never spot, synthesize, or generate SFX/music before inspecting real rendered stills and the VO-attached 1st cut draft video.

---

## Directing Foundations & Psychoacoustic Physics
- **Soundtrack Pyramid (Rose Ch. 4):** Priority stack: `Sound → Rhythm → Camera → Directing`. Dialogue is King (apex of the pyramid); hard FX & Foley anchor physical reality; score & ambience provide emotional support.
- **Protect the Center (Rose Ch. 4):** Reserve dead-center exclusively for speech. Never pan mono FX or musical leads center during dialogue; widen them into stereo or use Haas decorrelation so the phantom center stays pristine.
- **Bark Scale Critical-Band Masking (Farnell Ch. 6):** The human cochlea parses 24 critical bands (~1/3 octave). Two sounds sharing a critical band mask each other. Carve 800 Hz–3.5 kHz on background beds to prevent vocal occlusion.
- **Haas Precedence & Room T60 (Farnell Ch. 5–6):** Reflections $<30\text{ ms}$ fuse into direct sound (perceived as belonging to the source object); reflections $>30\text{ ms}$ are heard as room reverb/distance. Reverb creates distance, never synthetic "bigness".
- **Talking About Sound (Farnell Sec 6.7):** Reject unqualified nouns ("airplane", "tap"). Describe physical materials (cast iron, pine, silk), excitation gerunds (scraping, cracking, sloshing), Laban gestures (thrust, slash, glide), and exact decay tails.
- **Dramaturgy of Silence:** Every film requires $\ge 2$ true acoustic silences. Cutting music/beds elevates dialogue weight.

---

## Section A — Engine Routing Matrix

| Sound Category | Preferred Engine / Model | Technical Criteria & Rationale |
| :--- | :--- | :--- |
| **Organic Foley & Everyday SFX** | **Earshot** (`earshot make`) | Procedural CPU DSP; instantaneous, precise transient control, zero latency, seamless tail decay. |
| **Multi-Layer Composite Foley** | **Earshot** (`earshot build`) | Discrete exciter + resonator layers (e.g. footstep scuff + sole slap + floor creak). |
| **Complex Cinematic / Exotic SFX** | **Mirli** (`audiocpp-stable-audio-3-sfx`) | Photorealistic materials, acoustic environments, complex fluid/gas dynamics (1–5s tight duration). |
| **Underscore, Drones & Transitions** | **Mirli** (`audiocpp-stable-audio-3-small-music`) | Atmospheric beds, tempo-locked transitions, genre cues (10–30s duration, 300Hz–3kHz pocketed). |
| **Lyrics / Songs / Extended Music** | **Mirli** (`audiocpp-ace-step`) | Full songs with vocals or extended MIT-licensed music (extend / cover / repaint supported). |
| **High-Impact Dramatic Beats** | **Strategic Silence** | Complete acoustic drop ($\ge 2$ per film) before or after climactic story moments. |

---

## Section B — Soundbox (Mirli) Prompt Formulas
- **Rule 1 (Clip Duration):** Enforce strict duration matching (0.5–2s for one-shots, 2–5s for foley/impacts, 8–20s for ambience beds, 10–30s for musical cues).
- **Rule 2 (Descriptors & Space):** Describe physical material + excitation action + acoustic space in present tense; omit emotional adjectives ("scary", "epic"). Use positive dry descriptors (`dry, close-mic, short decay, zero reverb`) when you need clean stems to mix in FFmpeg.
- **Rule 3 (Variations & Reuse):** Search `soundbox.list_sounds` before generating; use `variations=2..4` for sets (footsteps, impacts, UI blips) and tag every take for project organization.

### 1. `audiocpp-stable-audio-3-sfx` Formula
`[Physical Source & Material] [Excitation Action & ADSR/Decay Tail], [Spectral Weight], [Mic Perspective & Acoustic Space].`
- *Fire (Farnell Ch. 34):* `Campfire dry pine logs, rapid crackling sparks, popping resin micro-explosions, gentle low convective air rush, sharp attacks, dry close-mic, zero reverb.`
- *Water (Farnell Ch. 37–38):* `Viscous liquid poured into glass beaker, rhythmic resonant Minnaert bubble chirps, smooth acoustic dissipation tail, close perspective, dead room.`
- *Wind (Farnell Ch. 41):* `Cold winter wind gust blowing against metal railing, aeolian whistle tones, low-frequency turbulent buffeting, wide stereo perspective, exterior natural decay.`
- *Thunder (Farnell Ch. 40):* `Distant rolling thunderclap, sharp initial lightning crack followed by deep low-end reverberant rumble, multi-path acoustic dispersion, cinematic wide field.`
- *Machine / Sci-Fi (Farnell Ch. 47 & 57):* `Heavy pneumatic airlock mechanism unlatching, titanium teeth sliding, high-frequency hiss release followed by heavy metallic slam, dry studio capture.`

### 2. `audiocpp-stable-audio-3-small-music` / `audiocpp-ace-step` Formula
`[Genre & Mood], [Orchestration & Register leaving 300Hz–3kHz open for VO], [Tempo, Evolution & Dynamics], [Production Space].`
- *VO Underscore Example:* `Cinematic minimalist neo-classical underscore, somber introspective mood, sub-bass cello drones and delicate high violin harmonics leaving 300Hz-3kHz midrange open, 72 BPM slow gradual build, wide stereo field, dry intimate room.`

---

## Section C — Earshot 8-Axis Sculpting Cheat Sheet

| Earshot Flag | Value Range | Acoustic Physics Concept (Farnell) | Operator Utility |
| :--- | :---: | :--- | :--- |
| `--bright` | `-1.0` to `1.0` | Spectral centroid & HF harmonic cutoff | Negative = muffled/distant; Positive = razor-sharp transient sheen. |
| `--hard` | `-1.0` to `1.0` | Excitation velocity & strike impact stiffness | Negative = soft felt pad; Positive = steel hammer striking anvil. |
| `--ring` | `-1.0` to `1.0` | Resonator damping factor ($Q$) & modal decay | Negative = deadened thud; Positive = resonant bell/crystal sustain. |
| `--size` | `-1.0` to `1.0` | Physical body mass & wavelength scale | Negative = insect footstep/needle drop; Positive = gargantuan tectonic slab. |
| `--space` | `-1.0` to `1.0` | Early reflection density & room T60 | Negative = anechoic dry booth; Positive = cavernous cathedral. |
| `--width` | `-1.0` to `1.0` | Stereo correlation & Haas decorrelation | Negative = pin-point mono center; Positive = ultrawide panoramic spread. |
| `--energy` | `-1.0` to `1.0` | Kinetic friction, non-linear drive & air turbulence | Negative = gentle whisper/purr; Positive = violent explosive burst. |
| `--motion` | `-1.0` to `1.0` | Modulation rate, tremolo & spatial traversal | Negative = static locked source; Positive = rapid Doppler/flurry flutter. |

---

## Section D — Copy-Paste FFmpeg Mix & Mastering Chains

### 1. Format Normalization (Run Before Mixing)
```bash
ffmpeg -nostdin -y -i input.wav -af "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo" norm.wav
```

### 2. Full Production Mix: Sidechain VO Ducking + Bed Pocket EQ + Ambience HPF + Loudnorm
```bash
ffmpeg -nostdin -y -i vo.wav -i bed.wav -i amb.wav -filter_complex \
  "[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=85,volume=1.0[vox_raw]; \
   [vox_raw]asplit=2[vox][sc]; \
   [1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,equalizer=f=2200:t=q:w=1.0:g=-4.5[bed_eq]; \
   [bed_eq][sc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=550[bed_ducked]; \
   [2:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=120,volume=-12dB[amb_clean]; \
   [vox][bed_ducked][amb_clean]amix=inputs=3:duration=first:normalize=0[mix]; \
   [mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=summary" \
  -c:a pcm_s24le -ar 48000 master_audio.wav
```

### 3. Stereo Widening & Phantom-Center Protection for Big SFX under Mono VO
```bash
# Decorrelate mono SFX to sides using Haas 18ms delay, clearing center for VO:
ffmpeg -nostdin -y -i mono_sfx.wav -af "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay=0|18,stereotools=mlev=0.45:slev=1.35" -c:a pcm_s24le -ar 48000 sfx_wide.wav
```

---

## Section E — Pre-Mix QA Checklist (Jay Rose Ch. 18 Troubleshooting)
1. **Masking Check:** Does music or Foley clash with voice consonants (1.5–3 kHz)? If muddy, increase sidechain ratio to 6:1 or carve -4.5 dB at 2.2 kHz on the bed.
2. **Pumping Check:** Does background ambience surge ("breathe") unnaturally during speech pauses? If yes, lengthen compressor release to $\ge 550\text{ ms}$ or raise threshold.
3. **Clipping / True-Peak:** Do intersample peaks exceed $-1.5\text{ dBTP}$? Run `loudnorm=TP=-1.5` to eliminate DAC intersample distortion.
4. **Center Crowding:** Are mono sound effects or musical solos fighting the VO? Check mono sum; push effects into wide stereo channels via Haas delay or sidechain EQ.
5. **Sudden Ambience Cuts:** Does room tone drop dead at scene transitions? Ensure room tone bridges scene cuts with 2-frame equal-power crossfades.
6. **Mobile Speaker Translation:** Does the mix retain punch on small phone/tablet speakers? Confirm voice fundamentals (100–250 Hz) and consonants (1.8–3.5 kHz) carry without subwoofer assistance.
