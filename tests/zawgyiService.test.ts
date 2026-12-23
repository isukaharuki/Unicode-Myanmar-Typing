import { describe, expect, it } from 'vitest';
import { convertZawgyiToUnicode, detectZawgyi } from '@/engine/zawgyiService';

describe('zawgyiService', () => {
  it('does not trigger warning on pure English/ASCII text', () => {
    const res = detectZawgyi('Hello world 2026! Practice calmly.');
    expect(res.hasMyanmarScript).toBe(false);
    expect(res.isLikelyZawgyi).toBe(false);
  });

  it('does not false-positive on clean Myanmar Unicode text', () => {
    const unicodeSample =
      'မင်္ဂလာပါ။ မြန်မာယူနီကုဒ်စနစ်ဖြင့် စာရိုက်လေ့ကျင့်ခြင်းသည် စိတ်နှလုံးကို အေးချမ်းစေပါသည်။';
    const res = detectZawgyi(unicodeSample);
    expect(res.hasMyanmarScript).toBe(true);
    expect(res.isLikelyZawgyi).toBe(false);
    expect(res.probability).toBeLessThan(0.5);
  });

  it('detects legacy Zawgyi text and converts it cleanly to Unicode', () => {
    // Classic Zawgyi-encoded Burmese ("မင်္ဂလာပါ။ မြန်မာစာ ယူနီကုဒ်")
    const zawgyiSample = 'မဂၤလာပါ။ ျမန္မာစာ အဆင္ေျပပါေစ။ ေက်းဇူးတင္ပါတယ္။';
    const detected = detectZawgyi(zawgyiSample);
    expect(detected.hasMyanmarScript).toBe(true);
    expect(detected.isLikelyZawgyi).toBe(true);

    const converted = convertZawgyiToUnicode(zawgyiSample);
    expect(converted).toContain('မင်္ဂလာပါ');
    expect(converted).toContain('မြန်မာစာ');
    expect(detectZawgyi(converted).isLikelyZawgyi).toBe(false);
  });
});
