describe('test suites for defuse-the-bombs kata', () => {
  const originalMathRandom = Math.random;
  const originalArrayValueOf = Array.prototype.valueOf;

  afterEach(() => {
    Math.random = originalMathRandom;
    Array.prototype.valueOf = originalArrayValueOf;
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  test('should invoke all 10 bomb defusal steps', async () => {
    const diffuse = vi.fn();
    vi.stubGlobal('Bomb', { diffuse });
    vi.stubGlobal('BombKey', 'mock-bomb-key');

    await import('./defuse-the-bombs');

    expect(diffuse).toHaveBeenCalledTimes(14);
    expect(diffuse).toHaveBeenNthCalledWith(1, 42);
    for (let i = 2; i <= 6; i++) {
      expect(diffuse).toHaveBeenNthCalledWith(i, 42);
    }
    expect(diffuse).toHaveBeenNthCalledWith(7, 'mock-bomb-key');
    expect(diffuse).toHaveBeenNthCalledWith(8);
    expect(diffuse).toHaveBeenNthCalledWith(9, 3.14159);

    const dateArg = diffuse.mock.calls[9]?.[0];
    expect(dateArg).toBeInstanceOf(Date);
    expect((dateArg as Date).getFullYear()).toBe(new Date().getFullYear() - 4);

    const frozenCode = diffuse.mock.calls[10]?.[0];
    expect(frozenCode).toEqual({ key: 43 });
    expect(Object.isFrozen(frozenCode)).toBe(true);

    const customNum = diffuse.mock.calls[11]?.[0];
    expect(Number(customNum)).toBe(9);
    expect(Number(customNum)).toBe(14);

    expect(diffuse).toHaveBeenNthCalledWith(13, 42);
    expect(Math.random()).toBe(0.5);
    expect(Math.random()).toBe(1);

    expect(diffuse).toHaveBeenNthCalledWith(14, 'eWVz');
    expect([1, 2, 3].valueOf()).toBe(6);
  });
});
