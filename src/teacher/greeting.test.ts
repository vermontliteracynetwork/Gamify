import { describe, expect, it } from 'vitest';
import { greeting } from './greeting';

const monMorning = new Date(2026, 11, 7, 9);
describe('Teacher Home greeting', () => {
  it('cycles through the lines with the first name', () => {
    expect(greeting('Kayden Smith', true, 0, monMorning)).toBe('Good morning, Kayden!');
    expect(greeting('Kayden Smith', true, 1, monMorning)).toBe("It's game time, Kayden!");
    expect(greeting('Kayden Smith', true, 2, monMorning)).toBe('What theme are you creating today, Kayden?');
    expect(greeting('Kayden Smith', true, 3, monMorning)).toBe('Happy Monday, Kayden!');
    expect(greeting('Kayden Smith', true, 4, monMorning)).toBe('Good morning, Kayden!');
  });
  it('skips the theme line on Free and follows the time of day', () => {
    expect(greeting('Kayden', false, 2, monMorning)).toBe('Happy Monday, Kayden!');
    expect(greeting('Kayden', false, 0, new Date(2026, 11, 7, 14))).toBe('Good afternoon, Kayden!');
    expect(greeting('Kayden', false, 0, new Date(2026, 11, 7, 19))).toBe('Good evening, Kayden!');
  });
  it('drops the name when none is saved', () => {
    expect(greeting(undefined, true, 0, monMorning)).toBe('Good morning!');
    expect(greeting('', true, 2, monMorning)).toBe('What theme are you creating today?');
  });
});
