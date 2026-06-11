import { useEffect, useRef, useState } from "react";
import { Mascot } from "./Mascot";

type UserType = "" | "Primary" | "Secondary";

type FloatInputProps = {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
  rightSlot?: React.ReactNode;
};

function FloatInput({ id, label, type = "text", value, onChange, onEnter, rightSlot }: FloatInputProps) {
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;
  return (
    <div className={`gs-field-wrap${floated ? " floated" : ""}`}>
      <input
        id={id}
        type={type}
        className="gs-pill-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onEnter) onEnter();
        }}
        placeholder=" "
      />
      <span className="gs-flabel">{label}</span>
      {rightSlot}
    </div>
  );
}

function FloatSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;
  return (
    <div className={`gs-select-wrap gs-field-wrap${floated ? " floated" : ""}`}>
      <select
        id={id}
        className="gs-pill-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <option value="" disabled hidden></option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      <span className="gs-flabel">{label}</span>
    </div>
  );
}

function EyeButton({ shown, onClick }: { shown: boolean; onClick: () => void }) {
  return (
    <button type="button" className="gs-eye-btn" onClick={onClick} aria-label="Toggle password visibility">
      {shown ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
          <line x1="1" y1="1" x2="23" y2="23"/>
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      )}
    </button>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Signup() {
  const [step, setStep] = useState(0);
  const [uType, setUType] = useState<UserType>("");
  const [uEmail, setUEmail] = useState("");
  const [uName, setUName] = useState("");
  const [uSchool, setUSchool] = useState("");
  const [uGrade, setUGrade] = useState("");
  const [uPass, setUPass] = useState("");
  const [uPass2, setUPass2] = useState("");
  const [showPass1, setShowPass1] = useState(false);
  const [showPass2, setShowPass2] = useState(false);

  const totalSteps = uType === "Primary" ? 7 : 5;
  const isTypePicker = step === 0;

  // speech bubble fade on step change
  const [bubbleVisible, setBubbleVisible] = useState(false);
  useEffect(() => {
    if (isTypePicker) return;
    setBubbleVisible(false);
    const t = setTimeout(() => setBubbleVisible(true), 90);
    return () => clearTimeout(t);
  }, [step, isTypePicker]);

  function pickType(t: UserType) {
    setUType(t);
    setTimeout(() => setStep(1), 320);
  }

  function ns() { setStep((s) => s + 1); }
  function goBack() { if (step > 0) setStep((s) => s - 1); }
  function jumpTo(target: number) { setStep(target); }

  // Build current step config
  const stepDef = (() => {
    if (step === 1) {
      const isPrimary = uType === "Primary";
      return {
        msg: isPrimary ? "Hi parent, I'm Robbie." : "Hi! I'm Robbie, your study buddy.",
        sub: isPrimary
          ? "I'll be the study buddy for your child. Let's get their account set up in about 60 seconds."
          : "Let's get you set up in about 60 seconds.",
        anim: "a-wave a-blink",
        nextLabel: "Let's go!",
        canNext: true,
        showBack: true,
        onNext: ns,
        body: null as React.ReactNode,
        noLine: true,
        isFinal: false,
      };
    }

    if (uType === "Primary") {
      if (step === 2) return {
        msg: "What's your child's email address?",
        sub: "Use your child's school or personal email.",
        anim: "a-talk a-blink",
        nextLabel: "Next",
        canNext: EMAIL_RE.test(uEmail.trim()),
        showBack: true,
        onNext: ns,
        body: (
          <FloatInput id="inp-email" label="Child's email address" type="email"
            value={uEmail} onChange={setUEmail} onEnter={tryNext} />
        ),
        noLine: false, isFinal: false,
      };
      if (step === 3) return {
        msg: "What's your child's name?",
        sub: "This is how we'll greet them on the platform.",
        anim: "a-talk a-blink",
        nextLabel: "Next",
        canNext: uName.trim().length > 0,
        showBack: true, onNext: ns,
        body: (
          <FloatInput id="inp-name" label="Child's name"
            value={uName} onChange={setUName} onEnter={tryNext} />
        ),
        noLine: false, isFinal: false,
      };
      if (step === 4) return {
        msg: `We're excited to have ${uName} with us!`,
        sub: "Tell us a bit about their school.",
        anim: "a-talk a-blink",
        nextLabel: "Next",
        canNext: uSchool.trim().length > 0 && uGrade.length > 0,
        showBack: true, onNext: ns,
        body: (
          <>
            <FloatInput id="inp-school" label="School name"
              value={uSchool} onChange={setUSchool} onEnter={tryNext} />
            <FloatSelect id="inp-grade" label="Grade / Year"
              value={uGrade} onChange={setUGrade}
              options={Array.from({ length: 6 }, (_, i) => `Primary ${i + 1}`)} />
          </>
        ),
        noLine: false, isFinal: false,
      };
      if (step === 5) {
        const err =
          uPass.length > 0 && uPass.length < 6
            ? "Password must be at least 6 characters."
            : uPass2.length > 0 && uPass !== uPass2
              ? "Passwords don't match."
              : "";
        return {
          msg: "One last thing — create a parent password.",
          sub: "Use this to access your parental dashboard. You can change it later.",
          anim: "a-talk a-blink",
          nextLabel: "Next",
          canNext: uPass.length >= 6 && uPass === uPass2,
          showBack: true, onNext: ns,
          body: (
            <>
              <FloatInput id="inp-pass" label="Password" type={showPass1 ? "text" : "password"}
                value={uPass} onChange={setUPass} onEnter={tryNext}
                rightSlot={<EyeButton shown={showPass1} onClick={() => setShowPass1(v => !v)} />} />
              <FloatInput id="inp-pass2" label="Confirm password" type={showPass2 ? "text" : "password"}
                value={uPass2} onChange={setUPass2} onEnter={tryNext}
                rightSlot={<EyeButton shown={showPass2} onClick={() => setShowPass2(v => !v)} />} />
              <div style={{ fontSize: 13, color: "#E04E07", textAlign: "center", minHeight: 18 }}>{err}</div>
            </>
          ),
          noLine: false, isFinal: false,
        };
      }
      if (step === 6) return {
        msg: "We've created a dashboard for you.",
        sub: "Use your created password to access it.",
        anim: "a-talk a-blink",
        nextLabel: "Got it!",
        canNext: true, showBack: true, onNext: ns,
        body: (
          <div style={{
            width: "100%", maxWidth: 1100, height: "min(62vh, 560px)",
            background: "linear-gradient(135deg,#F2E9D8 0%,#E5D9C9 100%)",
            borderRadius: 20, border: "1.5px dashed #C8B8A2",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 8, color: "#8C7B6B",
          }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5">
              <polygon points="23 7 16 12 23 17 23 7"/>
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
            </svg>
            <span style={{ fontFamily: "var(--gs-font-display)", fontSize: 15, fontWeight: 500, opacity: 0.6 }}>
              Demo video coming soon
            </span>
          </div>
        ),
        noLine: false, isFinal: false, noScroll: true, compactMascot: true,
      };

      if (step === 7) return {
        msg: "You're all set!",
        sub: `${uName} · ${uGrade} · ${uSchool}`,
        anim: "a-jump a-blink",
        nextLabel: "Start learning",
        canNext: true, showBack: false,
        onNext: () => alert(`Welcome aboard, ${uName}!`),
        body: null, noLine: false, isFinal: true,
      };
    }

    if (uType === "Secondary") {
      if (step === 2) return {
        msg: "What's your email address?",
        sub: "Either your school or personal email works!",
        anim: "a-talk a-blink",
        nextLabel: "Next",
        canNext: EMAIL_RE.test(uEmail.trim()),
        showBack: true, onNext: ns,
        body: (
          <FloatInput id="inp-email" label="Email address" type="email"
            value={uEmail} onChange={setUEmail} onEnter={tryNext} />
        ),
        noLine: false, isFinal: false,
      };
      if (step === 3) return {
        msg: "What's your name?",
        sub: "This is how we'll call you on the platform.",
        anim: "a-talk a-blink",
        nextLabel: "Next",
        canNext: uName.trim().length > 0,
        showBack: true, onNext: ns,
        body: (
          <FloatInput id="inp-name" label="Your name"
            value={uName} onChange={setUName} onEnter={tryNext} />
        ),
        noLine: false, isFinal: false,
      };
      if (step === 4) return {
        msg: `Nice to meet you, ${uName}!`,
        sub: "Tell us a bit about your school.",
        anim: "a-talk a-blink",
        nextLabel: "Next",
        canNext: uSchool.trim().length > 0 && uGrade.length > 0,
        showBack: true, onNext: ns,
        body: (
          <>
            <FloatInput id="inp-school" label="School name"
              value={uSchool} onChange={setUSchool} onEnter={tryNext} />
            <FloatSelect id="inp-grade" label="Grade / Year"
              value={uGrade} onChange={setUGrade}
              options={Array.from({ length: 6 }, (_, i) => `Secondary ${i + 1}`)} />
          </>
        ),
        noLine: false, isFinal: false,
      };
      if (step === 5) return {
        msg: `You're all set, ${uName}!`,
        sub: `${uGrade} · ${uSchool}`,
        anim: "a-jump a-blink",
        nextLabel: "Start learning",
        canNext: true, showBack: false,
        onNext: () => alert(`Welcome aboard, ${uName}!`),
        body: null, noLine: false, isFinal: true,
      };
    }

    return null;
  })();

  function tryNext() {
    if (stepDef && stepDef.canNext) stepDef.onNext();
  }

  // autofocus first input after step renders
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const el = bodyRef.current?.querySelector<HTMLInputElement>(
        'input[type="text"], input[type="email"]'
      );
      el?.focus();
    }, 200);
    return () => clearTimeout(t);
  }, [step]);

  // Final-step staged reveal: mascot zooms to center, progress fades, then button after 3s
  const isFinal = !!stepDef?.isFinal;
  const [finalReady, setFinalReady] = useState(false);
  useEffect(() => {
    setFinalReady(false);
    if (!isFinal) return;
    const t = setTimeout(() => setFinalReady(true), 3000);
    return () => clearTimeout(t);
  }, [isFinal, step]);

  const noScroll = isFinal || (uType === "Primary" && step === 6);

  // ── Step 0: Type picker (full white) ──
  if (isTypePicker) {
    return (
      <div className="gs-app">
        <div className="gs-signup">
          <div className="gs-body" style={{ justifyContent: "center", minHeight: "100vh" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", maxWidth: 380 }}>
              <div style={{ marginBottom: 24 }}>
                <Mascot anim="a-bob a-blink" width={180} />
              </div>
              <div style={{ fontFamily: "var(--gs-font-display)", fontSize: 28, fontWeight: 700, color: "var(--gs-ink-2)", textAlign: "center", marginBottom: 8 }}>
                Who's signing up?
              </div>
              <div style={{ fontFamily: "var(--gs-font-body)", fontSize: 15, color: "var(--gs-muted)", textAlign: "center", marginBottom: 32 }}>
                This helps us set up the right experience.
              </div>
              <div className="gs-choice-col">
                <button className={`gs-choice-btn${uType === "Primary" ? " sel" : ""}`} onClick={() => pickType("Primary")}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3L2 9l10 6 10-6-10-6z"/><path d="M2 9v6"/><path d="M22 9v6"/><path d="M6 12v5c0 1.1 2.686 2 6 2s6-.9 6-2v-5"/>
                  </svg>
                  <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
                    <span>Primary school student</span>
                    <span style={{ fontSize: 13, fontWeight: 400, color: "var(--gs-muted)", fontFamily: "var(--gs-font-body)" }}>
                      onboarded by parents
                    </span>
                  </span>
                </button>
                <button className={`gs-choice-btn${uType === "Secondary" ? " sel" : ""}`} onClick={() => pickType("Secondary")}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
                  </svg>
                  <span>Secondary school student</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!stepDef) return null;

  const nodeCount = totalSteps;
  const fillPct = ((step - 1) / (nodeCount - 1)) * 100;

  return (
    <div className="gs-app" style={noScroll ? { height: "100vh", overflow: "hidden" } : undefined}>
      <div className="gs-signup" style={noScroll ? { minHeight: "100vh", height: "100vh", overflow: "hidden" } : undefined}>
        {/* HERO */}
        <div className="gs-hero" style={noScroll && !isFinal ? { padding: "16px 60px 8px", gap: 12 } : undefined}>
          {/* Progress */}
          <div
            className="gs-prog-row"
            style={{
              opacity: isFinal ? 0 : 1,
              transition: "opacity 1.2s ease",
              pointerEvents: isFinal ? "none" : undefined,
            }}
          >
            <div className="gs-prog-track">
              <div className="gs-prog-line-bg"></div>
              <div className="gs-prog-line-fill" style={{ width: `${fillPct}%` }}></div>
              <div className="gs-prog-nodes">
                {Array.from({ length: nodeCount }, (_, n) => {
                  const ns = n + 1;
                  const cls =
                    "gs-prog-node" +
                    (ns < step ? " done" : "") +
                    (ns === step ? " active" : "");
                  return (
                    <div
                      key={ns}
                      className={cls}
                      title={ns < step ? "Go back" : ""}
                      onClick={ns < step ? () => jumpTo(ns) : undefined}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mascot + bubble */}
          <div
            className="gs-mascot-row"
            style={
              isFinal
                ? {
                    transform: "scale(1.35)",
                    transition: "transform 1.1s cubic-bezier(.34,1.56,.64,1)",
                    marginTop: 40,
                  }
                : (stepDef as any).compactMascot
                  ? { gap: 24 }
                  : undefined
            }
          >
            <Mascot anim={stepDef.anim} width={(stepDef as any).compactMascot ? 120 : 200} />
            <div
              className={`gs-bubble${bubbleVisible ? " visible" : ""}`}
              style={(stepDef as any).compactMascot ? { padding: "16px 22px", maxWidth: 380, borderRadius: "16px 16px 16px 6px" } : undefined}
            >
              <div className="gs-bbl-main" style={(stepDef as any).compactMascot ? { fontSize: 18, marginBottom: 4 } : undefined}>{stepDef.msg}</div>
              {stepDef.sub && <div className="gs-bbl-sub" style={(stepDef as any).compactMascot ? { fontSize: 13 } : undefined}>{stepDef.sub}</div>}
            </div>
          </div>

        </div>

        {/* BODY */}
        <div className="gs-body" style={noScroll ? { padding: "0 24px 16px" } : undefined}>
          <div className="gs-step-inputs" ref={bodyRef} style={noScroll ? { maxWidth: 1100 } : undefined}>{stepDef.body}</div>
          <div className={`gs-actions${stepDef.noLine ? " no-line" : ""}`} style={isFinal ? { borderTop: "none", paddingTop: 0, marginTop: 0, justifyContent: "center" } : undefined}>
            {!isFinal && stepDef.showBack ? (
              <button className="gs-btn gs-btn-ghost" onClick={goBack}>← Back</button>
            ) : <div />}
            {stepDef.nextLabel ? (
              isFinal ? (
                <button
                  className="gs-btn gs-btn-primary"
                  onClick={stepDef.onNext}
                  style={{
                    opacity: finalReady ? 1 : 0,
                    transform: finalReady ? "translateY(0) scale(1)" : "translateY(8px) scale(.96)",
                    transition: "opacity .5s ease, transform .5s ease",
                    pointerEvents: finalReady ? "auto" : "none",
                    fontSize: "1.15rem",
                    padding: "16px 40px",
                  }}
                >
                  {stepDef.nextLabel} →
                </button>
              ) : (
                <button
                  className="gs-btn gs-btn-primary"
                  disabled={!stepDef.canNext}
                  onClick={stepDef.onNext}
                >
                  {stepDef.nextLabel} →
                </button>
              )
            ) : <div />}
          </div>
        </div>
      </div>
    </div>
  );
}
