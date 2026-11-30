import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import { useState } from 'react';

interface TutorialModalProps {
  onClose: () => void;
  onTrySample?: () => void;
  hasReport: boolean;
}

const STEPS = [
  {
    kicker: 'STEP 01 / REQUEST YOUR SPOTIFY DATA',
    title: 'How to get your Extended History',
    description:
      'Spotify lets every user download their complete listening archive for free. Make sure to pick Extended Streaming History (not just Account Data) to unlock multi-year eras.',
    bullets: [
      '1. Sign in at spotify.com/account/privacy and scroll to "Download your data".',
      '2. Check "Extended streaming history" (you can uncheck Account data to keep it fast).',
      '3. Confirm the request in the email Spotify sends you.',
      '4. When the .zip arrives, drop it directly into GrooveDNA — zero server upload.',
    ],
    showSpotifyLink: true,
  },
  {
    kicker: 'STEP 02 / IDENTITY, ERAS & GENRES',
    title: 'Your taste decoded in 3 layers',
    description:
      'We filter out accidental skips (<30s), strip your IP address in memory, and map your listening into eras, Shannon entropy diversity, and 30+ core genres.',
    bullets: [
      '5-Axis DNA Helix & Last 12 Months vs. All-Time radar comparison.',
      'Auto-detected Musical Eras with turning points and survival rates.',
      'Anchor Artists, Passing Comets, Rising Stars & Rent-Free Albums.',
    ],
    showSpotifyLink: false,
  },
  {
    kicker: 'STEP 03 / TIME MACHINE & PLAYLISTS',
    title: 'Yearly recaps & custom mixes',
    description:
      'Flip through every year of your account at your own pace, test your memory with the Nostalgia Quiz, and spin up two custom playlists.',
    bullets: [
      'The Definitive 30: weighted proportionally across every era you lived through.',
      'The Explorer Mix: unheard tracks matched to your core genres & top artists.',
      'Export a crisp 9:16 PNG card to share your Sonic Archetype.',
    ],
    showSpotifyLink: false,
  },
];

export function TutorialModal({ onClose, onTrySample, hasReport }: TutorialModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#090a0d]/55 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in w-full max-w-xl rounded-[24px] bg-[#13151b]/95 backdrop-blur-xl border border-[#2a2d35] p-7 sm:p-8 space-y-6 relative shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#a0a3ae] hover:text-[#f6f6f0] transition cursor-pointer"
          aria-label="Close tutorial"
        >
          <X className="w-5 h-5" />
        </button>

        <div key={stepIdx} className="animate-page-in space-y-5">
          <div className="space-y-2 pr-6">
            <div className="text-[10px] font-semibold tracking-[1.4px] text-[#d3ff62]">
              {step.kicker}
            </div>
            <h2 className="text-[26px] font-semibold tracking-[-0.8px] text-[#f6f6f0] leading-snug">
              {step.title}
            </h2>
            <p className="text-[13px] text-[#a0a3ae] leading-relaxed">
              {step.description}
            </p>
          </div>

          <div className="rounded-2xl bg-[#090a0d]/85 border border-[#2a2d35] p-4 space-y-2.5 text-[12px] text-[#f6f6f0]">
            {step.bullets.map((b) => (
              <div key={b} className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d3ff62] mt-1.5 shrink-0" />
                <span className="leading-relaxed">{b}</span>
              </div>
            ))}
          </div>

          {step.showSpotifyLink && (
            <a
              href="https://www.spotify.com/account/privacy/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[12px] font-medium text-[#d3ff62] hover:underline"
            >
              Open spotify.com/account/privacy
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#2a2d35]/70">
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStepIdx(i)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  i === stepIdx ? 'w-6 bg-[#d3ff62]' : 'w-2 bg-[#252830] hover:bg-[#3d424d]'
                }`}
                aria-label={`Step ${i + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                onClick={() => setStepIdx(stepIdx - 1)}
                className="h-10 px-4 rounded-[14px] bg-[#252830] text-[#f6f6f0] text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[#30343f] transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            )}
            {stepIdx < STEPS.length - 1 ? (
              <button
                onClick={() => setStepIdx(stepIdx + 1)}
                className="h-10 px-5 rounded-[14px] bg-[#d3ff62] text-[#090a0d] text-[12px] font-semibold inline-flex items-center gap-1.5 hover:brightness-95 transition cursor-pointer"
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : !hasReport && onTrySample ? (
              <button
                onClick={() => {
                  onClose();
                  onTrySample();
                }}
                className="h-10 px-5 rounded-[14px] bg-[#d3ff62] text-[#090a0d] text-[12px] font-semibold hover:brightness-95 transition cursor-pointer"
              >
                Try Sample Data ↗
              </button>
            ) : (
              <button
                onClick={onClose}
                className="h-10 px-5 rounded-[14px] bg-[#d3ff62] text-[#090a0d] text-[12px] font-semibold hover:brightness-95 transition cursor-pointer"
              >
                Got it
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
