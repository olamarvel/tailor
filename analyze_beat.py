import json
import librosa
import numpy as np
import soundfile as sf

AUDIO_PATH = "public/beat.mp3"  # Change to "public/raw-beat.mp3" if needed
FPS = 60  # Match your Remotion Composition fps (30 or 60)

print("Loading audio...")
y, sr = librosa.load(AUDIO_PATH)
duration = librosa.get_duration(y=y, sr=sr)

print("Separating percussion and detecting beats...")
_, y_perc = librosa.effects.hpss(y)
onset_env = librosa.onset.onset_strength(y=y_perc, sr=sr)

tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)
bpm = float(np.squeeze(tempo))
beat_times = librosa.frames_to_time(beat_frames, sr=sr)

# Sharp percussion hits (kicks, snares, hats)
onset_times = librosa.onset.onset_detect(
    onset_envelope=onset_env, sr=sr, units="time"
)

to_frame = lambda t: int(round(float(t) * FPS))

data = {
    "fps": FPS,
    "durationInSeconds": round(duration, 3),
    "totalFrames": to_frame(duration),
    "bpm": round(bpm, 2),
    "beats": [
        {"sec": round(float(t), 3), "frame": to_frame(t)} for t in beat_times
    ],
    "onsets": [
        {"sec": round(float(t), 3), "frame": to_frame(t)} for t in onset_times
    ],
}

with open("public/beats.json", "w") as f:
    json.dump(data, f, indent=2)

# Sanity check: overlay audible clicks onto the track (clipped to prevent distortion)
clicks = librosa.clicks(times=beat_times, sr=sr, length=len(y))
preview = np.clip(y + clicks * 0.6, -1.0, 1.0)
sf.write("public/beat_check.wav", preview, sr)

print(f"Done: ~{bpm:.1f} BPM, {len(beat_times)} beats, {len(onset_times)} onsets")
print("Saved public/beats.json and public/beat_check.wav")
