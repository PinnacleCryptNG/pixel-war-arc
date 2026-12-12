import { useEffect, useRef, useState } from 'react';
import { AomiWidget } from '@aomi-labs/widget';
import { arcTestnet } from 'viem/chains';
import { Sparkles, X } from 'lucide-react';
import { aomiWidgetProps } from '@/aomi-config';
import '@aomi-labs/widget/styles.css';

const CONTRACT = '0xf6b7e56b1b440262cf77098aff39abad7c537cf5';
const CHAIN = 'Arc Testnet (chain id 5042002)';

export const AOMI_STARTERS = [
  {
    id: 'status',
    label: 'Canvas status',
    message:
      `On ${CHAIN}, read PixelWar at ${CONTRACT}: getSeason(), GRID_SIZE, and BASE_PRICE. ` +
      'Report whether the season is active, the prize pool, and the end time. Do not send a transaction.',
  },
  {
    id: 'balance',
    label: 'USDC & gas',
    message:
      `On ${CHAIN}, check my USDC and gas balance. Gas is native USDC (18 decimals). ` +
      'PixelWar spends ERC-20 USDC at 0x3600000000000000000000000000000000000000 (6 decimals), the same asset. ' +
      'If no wallet is connected, say what you will read after I connect. Do not send a transaction.',
  },
  {
    id: 'paint',
    label: 'Paint (12, 40) red',
    message:
      `Prepare an unsigned paintPixels call on ${CHAIN} for PixelWar at ${CONTRACT}. ` +
      'Paint pixel (x=12, y=40) red #ff4d6d. Ids are row-major, id = y * 100 + x, so this id is 4012. ' +
      'An unclaimed pixel costs 0.05 USDC. Show the transaction and wait for my approval before signing.',
  },
  {
    id: 'steal',
    label: 'Steal (5, 5)',
    message:
      `Prepare a steal on ${CHAIN} for PixelWar at ${CONTRACT}. ` +
      'Target pixel (x=5, y=5), id 505 (id = y * 100 + x). Read getPixel(505) first and report owner, color, and price. ' +
      'Stealing calls paintPixels at 2× the current price. Show the unsigned transaction and wait for my approval before signing.',
  },
  {
    id: 'season',
    label: 'Season prizes',
    message:
      `On ${CHAIN}, read getSeason() on PixelWar at ${CONTRACT}. ` +
      'Explain the 50/30/20 prize split, endSeason(), and claimEarnings(). Do not send a transaction.',
  },
] as const;

function setComposerText(input: HTMLElement, text: string) {
  input.focus();
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(input);
  selection?.removeAllRanges();
  selection?.addRange(range);
  const inserted = document.execCommand('insertText', false, text);
  if (!inserted || !(input.innerText || input.textContent || '').includes(text.slice(0, 24))) {
    input.textContent = text;
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
  }
}

async function waitForSendButton(root: ParentNode) {
  const started = Date.now();
  while (Date.now() - started < 2500) {
    const button = root.querySelector<HTMLButtonElement>('[data-testid="aomi-send"]');
    if (button && !button.disabled) return button;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return null;
}

/** Type a prompt into the embedded Aomi composer and send it. */
export async function sendAomiPrompt(root: ParentNode, text: string) {
  const input = root.querySelector<HTMLElement>('[data-testid="aomi-composer-input"]');
  if (!input) throw new Error('Aomi is still opening. Try the prompt again in a moment.');
  setComposerText(input, text);
  const send = await waitForSendButton(root);
  if (!send) throw new Error('Aomi could not take that message. Try again.');
  send.click();
}

interface Props {
  onClose?: () => void;
}

export function AskAomiPanel({ onClose }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const widgetProps = aomiWidgetProps();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const placeholder = 'Ask about a pixel, a balance, or a paint…';
    const rewrite = () => {
      host.querySelectorAll('span').forEach((node) => {
        if (node.textContent === 'Ask Aomi to swap, bridge, send, or deploy…') node.textContent = placeholder;
        if (node.textContent === 'Reply to Aomi…') node.textContent = 'Reply…';
      });
    };
    rewrite();
    const observer = new MutationObserver(rewrite);
    observer.observe(host, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  async function ask(starter: (typeof AOMI_STARTERS)[number]) {
    const host = hostRef.current;
    if (!host || busyId) return;
    setBusyId(starter.id);
    setError(null);
    try {
      await sendAomiPrompt(host, starter.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send that prompt.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="ask-aomi flex flex-col h-full min-h-0 min-w-0" aria-label="Ask Aomi">
      <div
        className="shrink-0 flex items-center justify-between gap-3 px-4 py-3"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles size={16} style={{ color: 'var(--accent-2)' }} />
            <h2 className="display font-bold text-base" style={{ color: 'var(--ink)' }}>Ask Aomi</h2>
          </div>
          <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--muted)' }}>
            Arc Testnet · guest chat
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors"
            style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
            aria-label="Close Ask Aomi"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="shrink-0 px-3 pt-3 pb-2">
        <div className="flex flex-wrap gap-1.5">
          {AOMI_STARTERS.map((starter) => (
            <button
              key={starter.id}
              type="button"
              className="aomi-chip"
              data-testid={`aomi-starter-${starter.id}`}
              disabled={busyId !== null}
              onClick={() => { void ask(starter); }}
            >
              {busyId === starter.id ? 'Sending…' : starter.label}
            </button>
          ))}
        </div>
        <p className="text-xs mt-2" style={{ color: 'var(--subtle)', lineHeight: 1.45 }}>
          No wallet needed to chat. Connect one only if you approve a transaction.
        </p>
        {error && (
          <p className="text-xs mt-1" role="alert" style={{ color: 'var(--danger)' }}>{error}</p>
        )}
      </div>

      <div ref={hostRef} className="ask-aomi-widget flex-1 min-h-0 min-w-0">
        <AomiWidget
          {...widgetProps}
          theme="dark"
          width="100%"
          height="100%"
          showSidebar={false}
          showHeader={false}
          walletFamilies={['evm']}
          walletPosition={null}
          features={{ library: false, settings: false, theme: false, activity: false }}
          controlBarProps={{ hideWallet: false, hideApiKey: true, hideModel: true, hideSafety: true }}
          wallets={{
            evm: {
              chains: [arcTestnet],
              rpcUrls: { [arcTestnet.id]: 'https://rpc.testnet.arc.io' },
              appName: 'PixelWar',
            },
            solana: false,
          }}
        />
      </div>
    </section>
  );
}
