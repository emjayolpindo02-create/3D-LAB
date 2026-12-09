import React from 'react';
import { FormulaToken } from '../lab/crissCross';

/**
 * Formats chemical formulas and ions with proper HTML <sub> and <sup> elements.
 * Supports explicit caret charges like "C2O4^2-", "Fe^3+", "PO4^3-", trailing single charges
 * like "Na+", "NO3-", "F-", and nested formula subscripts like "Ca3(PO4)2", "H2O", "Fe2S3".
 */
export function parseChemicalString(raw: string): FormulaToken[] {
  const tokens: FormulaToken[] = [];
  const trimmed = raw.trim();
  if (!trimmed) return tokens;

  // Split optional explicit charge suffix after '^' (e.g., "C2O4^2-", "Fe^3+")
  const caretIdx = trimmed.indexOf('^');
  let basePart = caretIdx >= 0 ? trimmed.slice(0, caretIdx) : trimmed;
  let supPart = caretIdx >= 0 ? trimmed.slice(caretIdx + 1) : '';

  // Also handle trailing '+' or '-' when no '^' was specified (e.g., "Na+", "NO3-", "F-")
  if (caretIdx < 0 && /[+-]$/.test(basePart)) {
    const signMatch = basePart.match(/(\d*[+-])$/);
    if (signMatch) {
      // Only treat trailing digits before +/- as charge if preceded by '^' or space;
      // for strings like "NO3-", the '3' is a subscript and only '-' is the charge.
      const sign = basePart.slice(-1);
      basePart = basePart.slice(0, -1);
      supPart = sign;
    }
  }

  let i = 0;
  while (i < basePart.length) {
    const ch = basePart[i];
    if (/\d/.test(ch)) {
      let digits = '';
      while (i < basePart.length && /\d/.test(basePart[i])) {
        digits += basePart[i];
        i++;
      }
      tokens.push({ text: digits, kind: 'sub' });
    } else {
      let text = '';
      while (i < basePart.length && !/\d/.test(basePart[i])) {
        text += basePart[i];
        i++;
      }
      tokens.push({ text, kind: 'normal' });
    }
  }

  if (supPart) {
    tokens.push({
      text: supPart.replace(/-/g, '−'),
      kind: 'sup',
    });
  }

  return tokens;
}

export function ChemTokenList({
  tokens,
  className = '',
}: {
  tokens: FormulaToken[];
  className?: string;
}) {
  return (
    <span className={`inline font-medium ${className}`}>
      {tokens.map((tok, idx) => {
        if (tok.kind === 'sub') {
          return (
            <sub key={idx} className="text-[0.72em] leading-none align-baseline relative top-[0.22em]">
              {tok.text}
            </sub>
          );
        }
        if (tok.kind === 'sup') {
          return (
            <sup key={idx} className="text-[0.72em] leading-none align-baseline relative -top-[0.42em] ml-[0.04em]">
              {tok.text}
            </sup>
          );
        }
        return <span key={idx}>{tok.text}</span>;
      })}
    </span>
  );
}

export function ChemFormula({
  formula,
  className = '',
}: {
  formula: string;
  className?: string;
}) {
  const tokens = React.useMemo(() => parseChemicalString(formula), [formula]);
  return <ChemTokenList tokens={tokens} className={className} />;
}

/**
 * Renders inline prose that may contain chemical formulas or ions (e.g., H2O, Mg^2+, PO4^3-, Mg3(PO4)2).
 */
const INLINE_CHEM_REGEX =
  /(\b(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)*(?:\^\d*[+-]|[+-])?(?=\s|[.,;:?!)]|$))/g;

function looksLikeChemToken(token: string): boolean {
  if (!token || /\s/.test(token)) return false;
  if (!/^(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*)+(?:\^\d*[+-]|[+-])?$/.test(token)) {
    return false;
  }
  if (/[0-9^+-]|\(/.test(token)) {
    return true;
  }
  return /^(?:HCl|HBr|HI|HF|NaF|NaCl|NaOH|KCl|KBr|AgCl|ZnS|CuO|CuCl|FeS|FeO|HgO|LiO|CO)$/.test(
    token,
  );
}

export function ChemProse({ text }: { text: string }) {
  const parts = text.split(INLINE_CHEM_REGEX);
  return (
    <>
      {parts.map((part, idx) =>
        looksLikeChemToken(part) ? (
          <ChemFormula key={idx} formula={part} />
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}
