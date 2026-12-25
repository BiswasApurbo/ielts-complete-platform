"use client";
import { useEffect, useRef, useState } from "react";
import { MODULES } from "@/lib/labels";
import { castVoices, englishVoices, speakLines, speechSupported, useVoices, type Playback } from "@/lib/speech";
import { EMPTY_STATE, exportState, importState, type AppState, type Settings } from "@/lib/state";
import { getState, setState, useApp, useReady } from "@/lib/store";
import { Loading, ModuleDot, Section } from "./ui";

const change = (part: Partial<Settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...part } }));

function Toggle({ checked, onChange, label, help, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode; help?: string; disabled?: boolean }) {
  return (
    <label className="flex min-h-11 items-start gap-3 py-1.5">
      <input type="checkbox" className="mt-1" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span><span className="flex items-center gap-2 font-semibold">{label}</span>{help && <span className="block max-w-[60ch] text-sm text-dust">{help}</span>}</span>
    </label>
  );
}

export function SettingsForm() {
  const ready = useReady();
  return ready ? <Form /> : <Loading />;
}

function Form() {
  const settings = useApp((s) => s.settings);
  const on = MODULES.filter((m) => settings.modules[m.id]).length;
  return (
    <div className="max-w-3xl">
      <Section title="Practice" id="practice">
        <Toggle checked={settings.timers} onChange={(timers) => change({ timers })} label="Show timers" help="Timers never stop you. Turn this off to hide them everywhere, including the speaking countdown." />
        <Toggle checked={settings.playOnce} onChange={(playOnce) => change({ playOnce })} label="Play recordings once only" help="As in the exam. Off means you can replay while you learn." />
        <fieldset className="mt-3">
          <legend className="font-semibold">Passage text size</legend>
          <div className="mt-1 flex flex-wrap gap-x-6">
            {(["small", "normal", "large"] as const).map((s) => (
              <label key={s} className="flex min-h-11 items-center gap-2"><input type="radio" name="size" checked={settings.passageSize === s} onChange={() => change({ passageSize: s })} />{s[0].toUpperCase() + s.slice(1)}</label>
            ))}
          </div>
        </fieldset>
      </Section>
      <VoiceSettings settings={settings} />
      <Section title="Modules" id="modules">
        <p className="mb-2 max-w-[65ch] text-dust">Hide a module from the menu, the advice and new plans. Its saved scores are kept.</p>
        {MODULES.map((m) => (
          <Toggle key={m.id} checked={settings.modules[m.id]} disabled={on === 1 && settings.modules[m.id]} onChange={(v) => change({ modules: { ...settings.modules, [m.id]: v } })} label={<><ModuleDot module={m.id} />{m.label}</>} help={on === 1 && settings.modules[m.id] ? "At least one module stays on." : undefined} />
        ))}
        <p className="mt-2 max-w-[65ch] text-sm text-dust">An existing plan keeps its tasks. Use &ldquo;Rebuild from my latest scores&rdquo; on the plan page to apply the change.</p>
      </Section>
      <DataSettings />
    </div>
  );
}

function VoiceSettings({ settings }: { settings: Settings }) {
  const voices = englishVoices(useVoices());
  const [error, setError] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const playback = useRef<Playback | null>(null);
  useEffect(() => () => playback.current?.stop(), []);
  const test = () => {
    setError(null);
    setTesting(true);
    playback.current?.stop();
    const cast = castVoices([{ id: "a", name: "", voice: "female" }, { id: "b", name: "", voice: "male" }], voices, settings.voiceURI);
    playback.current = speakLines(
      [{ text: "Hello. This is how the first speaker will sound.", pick: cast.a }, { text: "And this is the second speaker.", pick: cast.b }],
      { rate: settings.rate, onLine: () => {}, onDone: () => setTesting(false), onError: (m) => { setError(m); setTesting(false); } },
    );
  };
  return (
    <Section title="Listening voice" id="voice">
      {!speechSupported() ? <p className="text-dust">This browser cannot read text aloud. Try Chrome, Edge or Safari.</p> : (
        <>
          <label htmlFor="voice-pick" className="block font-semibold">Main voice</label>
          <select id="voice-pick" className="field mt-1 w-full max-w-md" value={voices.some((v) => v.voiceURI === settings.voiceURI) ? settings.voiceURI! : ""} onChange={(e) => change({ voiceURI: e.target.value || null })}>
            <option value="">Choose for me</option>
            {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang.replace("_", "-")})</option>)}
          </select>
          <p className="mt-1 max-w-[65ch] text-sm text-dust">{voices.length === 0 ? "No English voice was found on this device yet. " : ""}Voices come from your device. In a conversation, the second speaker gets a different voice when there is one.</p>
          <label htmlFor="rate" className="mt-5 block font-semibold">Speed: <span className="tabular-nums">{settings.rate.toFixed(2)}</span></label>
          <input id="rate" type="range" min="0.6" max="1.3" step="0.05" value={settings.rate} onChange={(e) => change({ rate: Number(e.target.value) })} className="h-11 w-full max-w-md accent-yellow" />
          <p className="text-sm text-dust">1.00 is the normal speed of the voice.</p>
          <button type="button" className="btn mt-3" disabled={testing} onClick={test}>{testing ? "Playing\u2026" : "Test the voice"}</button>
          {error && <p role="alert" className="mt-2 text-bad">{error}</p>}
        </>
      )}
    </Section>
  );
}

function DataSettings() {
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState<AppState | null>(null);
  const [resetting, setResetting] = useState(false);
  const save = () => {
    const now = new Date();
    const url = URL.createObjectURL(new Blob([exportState(getState(), now)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `ielts-progress-${now.toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ ok: true, text: "Your progress file was downloaded." });
  };
  return (
    <Section title="Your data" id="data">
      <p className="max-w-[65ch] text-dust">Everything is stored in this browser. Clearing browser data deletes it, so export a copy sometimes, or to move to another device. Speaking recordings are never stored.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={save}>Export progress</button>
        <button type="button" className="btn" onClick={() => file.current?.click()}>Import progress</button>
        <button type="button" className="btn border-bad text-bad" onClick={() => setResetting(true)}>Delete everything</button>
      </div>
      <input ref={file} type="file" accept="application/json,.json" aria-label="Progress file" className="sr-only" tabIndex={-1} onChange={async (e) => {
        const input = e.target;
        const f = input.files?.[0];
        if (!f) return;
        const r = importState(await f.text());
        input.value = "";
        if (r.ok) {
          setMessage(null);
          setPending(r.state);
        } else setMessage({ ok: false, text: r.error });
      }} />
      {pending && (
        <div role="alert" className="mt-4 rounded-md border border-edge p-4">
          <p>This file has {pending.attempts.length} scores, {pending.essays.length} essays{pending.plan ? " and a study plan" : ""}. It replaces everything here now.</p>
          <div className="mt-3 flex gap-3">
            <button type="button" className="btn btn-small" onClick={() => {
              setState(() => pending);
              setPending(null);
              setMessage({ ok: true, text: "Your progress was imported." });
            }}>Replace my progress</button>
            <button type="button" className="btn btn-small" onClick={() => setPending(null)}>Cancel</button>
          </div>
        </div>
      )}
      {resetting && (
        <div role="alert" className="mt-4 rounded-md border border-bad p-4">
          <p>Delete all scores, essays, plans and settings from this browser? You cannot undo this. Export first if you may want them later.</p>
          <div className="mt-3 flex gap-3">
            <button type="button" className="btn btn-small border-bad text-bad" onClick={() => {
              setState(() => EMPTY_STATE);
              setResetting(false);
              setMessage({ ok: true, text: "Everything was deleted." });
            }}>Delete everything now</button>
            <button type="button" className="btn btn-small" onClick={() => setResetting(false)}>Cancel</button>
          </div>
        </div>
      )}
      <p role="status" className={`mt-3 ${message?.ok ? "text-good" : "text-bad"}`}>{message?.text}</p>
    </Section>
  );
}
