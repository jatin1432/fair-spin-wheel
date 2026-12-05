# Fair Spin Wheel (Yes / No demo)

A tiny, dependency-free spin wheel that shows how to pick a **fair** random result in the browser.

The winner is chosen with `crypto.getRandomValues()` (with rejection sampling to avoid modulo bias) **before** the animation starts. The spin animation only displays a result that was already decided, so it can't be nudged by timing or frame rate.

**Live demo:** open `index.html` in any browser.

## How it works

1. `fairIndex(n)` draws a 32-bit value from the Web Crypto API and rejects values that would bias the result.
2. The wheel rotation is calculated so the chosen slice lands exactly under the pointer.
3. A CSS transition plays the spin, then the result is announced.

## Full version

This is a stripped-down version of the wheel used on **[WheelOfSpins](https://wheelofspins.com/)**, a free online spin wheel and random picker with custom entries, colors, sounds, winner removal and shareable links:

- [Yes or No Wheel](https://wheelofspins.com/yes-or-no-wheel/)
- [Random Name Picker](https://wheelofspins.com/random-name-picker/)
- [Wheel templates](https://wheelofspins.com/templates/)

## Further reading

- [How to Build a Fair Spin Wheel: Why Math.random() Isn't Enough](https://wheelofspins.hashnode.dev/how-to-build-a-fair-spin-wheel-why-math-random-isn-t-enough)
- [Shareable Links Without a Backend](https://dev.to/wheelofspins/shareable-links-without-a-backend-store-your-apps-state-in-the-url-54oc)

## Credits

Developed by [Monday Blues Media](https://www.mondaybluesmedia.com/).

## License

MIT
