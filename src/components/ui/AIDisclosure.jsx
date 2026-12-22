import React from 'react';
import { Info } from 'lucide-react';

// Shown on every AI-generated content section. Content here (company facts, interview
// questions, salary figures, etc.) is a language-model completion with no retrieval or
// verification step — it can be wrong, outdated, or entirely fabricated. This exists so
// that's never ambiguous to the person reading it.
export default function AIDisclosure() {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '10px 14px', marginBottom: 20,
      borderRadius: 'var(--radius-md)',
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      fontSize: '0.85rem', lineHeight: 1.55, color: 'var(--text-secondary)',
    }}>
      <Info size={16} strokeWidth={1.8} style={{ flexShrink: 0, marginTop: 2, color: 'var(--warning)' }} />
      <span>
        <strong style={{ color: 'var(--text-primary)' }}>AI-generated content.</strong> This is produced by a language model with no live data access —
        treat facts, figures, and questions here as a study starting point, not verified truth. Cross-check anything important.
      </span>
    </div>
  );
}
