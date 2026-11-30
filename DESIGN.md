# Design reference

Source: https://kingriver.com.au/
Page: Australian Wagyu Beef \| King River Legendary Wagyu

Measured from 120 rendered elements at 1280 x 551px. This is a sample of the current document and state, not the original design source.

## Color palette

Only observed CSS colors are listed. Usage labels describe where a color was found. Hex is an sRGB preview; retain the original CSS value for its color space and transparency.

Usage | Original CSS value | sRGB hex | Observed root properties | Occurrences
--- | --- | --- | --- | ---
Text | rgb(229, 36, 10) | #E5240A |  | 35
Text | rgb(246, 237, 232) | #F6EDE8 |  | 2
Surface | rgba(229, 36, 10, 0.3) | #E5240A4D |  | 3
Surface | rgb(229, 36, 10) | #E5240A |  | 3
Surface | rgb(59, 16, 19) | #3B1013 |  | 3
Surface | rgb(246, 237, 232) | #F6EDE8 |  | 3
Surface | rgb(0, 0, 0) | #000000 |  | 2
Surface | rgb(242, 229, 222) | #F2E5DE |  | 2
Surface | rgb(235, 209, 186) | #EBD1BA |  | 2
Border | rgba(229, 36, 10, 0.3) | #E5240A4D |  | 3
Gradient | rgb(229, 36, 10) | #E5240A |  | 12
Gradient | rgb(246, 237, 232) | #F6EDE8 |  | 6
Icon | rgb(229, 36, 10) | #E5240A |  | 15
Icon | rgb(246, 237, 232) | #F6EDE8 |  | 1

## Typography

Role | Family | Size | Weight | Line height | Tracking | Text transform
--- | --- | --- | --- | --- | --- | ---
Heading | sweet-sans-pro, sans-serif | 32px | 700 | 40px | normal | uppercase
Section heading | sweet-sans-pro, sans-serif | 32px | 700 | 40px | normal | uppercase
Subheading | sweet-sans-pro, sans-serif | 26px | 700 | 32.5px | normal | uppercase
Body | feijoa, serif | 14px | 500 | 22.75px | normal | none
Small text | sweet-sans-pro, sans-serif | 12px | 700 | 15px | normal | uppercase

## Spacing

Value | Occurrences
--- | ---
6px | 3
10px | 6
16px | 12
20px | 18
24px | 1
40px | 1
48px | 15
64px | 6
80px | 12
846.156px | 1

## Layout gaps

Value | Occurrences
--- | ---
8px | 12
10px | 6
16px | 2
32px | 6
40px | 2
64px | 12

## Corner radii

No values observed in this sample.

## Shadows

No values observed in this sample.

## Motion durations

Value | Occurrences
--- | ---
0.8s | 8
0.45s | 8
0.34s | 3
0.3s | 3
0.15s | 3
0.2s | 2

## Motion easing

Value | Occurrences
--- | ---
cubic-bezier(0.33, 1, 0.68, 1) | 15
cubic-bezier(0.16, 1, 0.3, 1) | 7
ease-out | 3
linear | 1
ease | 1

### Accessible keyframe names

- pulse
- marker-pulse
- header-item-in
- page-transition-failsafe
- hero-zoom
- hero-rule
- hero-meta
- button-arrow-through
- button-arrow-back
- range-cta-wipe
- form-spin
- insight-rule-redraw

## Component recipes

Computed styles for the captured state. Selectors identify sampled elements; text and placeholders come from the page. Form values are excluded. These style specimens do not reconstruct child markup or uncaptured interaction states.

### Button 1

Observed text or placeholder: OUR STORY

```css
a.button {
  align-items: center;
  backdrop-filter: none;
  background-color: rgba(0, 0, 0, 0);
  background-image: linear-gradient(114deg, rgb(246, 237, 232) 0px, rgb(246, 237, 232) 50%, rgb(229, 36, 10) 50%, rgb(229, 36, 10) 100%), linear-gradient(114deg, rgb(229, 36, 10) 0px, rgb(229, 36, 10) 50%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0) 100%);
  border-bottom-color: rgba(229, 36, 10, 0.3);
  border-bottom-style: solid;
  border-bottom-width: 0.666667px;
  border-left-color: rgba(229, 36, 10, 0.3);
  border-left-style: solid;
  border-left-width: 0.666667px;
  border-radius: 0px;
  border-right-color: rgba(229, 36, 10, 0.3);
  border-right-style: solid;
  border-right-width: 0.666667px;
  border-top-color: rgba(229, 36, 10, 0.3);
  border-top-style: solid;
  border-top-width: 0.666667px;
  box-shadow: none;
  color: rgb(229, 36, 10);
  display: flex;
  font-family: sweet-sans-pro, sans-serif;
  font-size: 14px;
  font-weight: 700;
  gap: 10px;
  justify-content: normal;
  letter-spacing: 0.7px;
  line-height: 22.75px;
  opacity: 1;
  padding-bottom: 10px;
  padding-left: 20px;
  padding-right: 20px;
  padding-top: 10px;
  text-transform: uppercase;
}
```

Ancestor backgrounds (outermost first):

Layer | Background color | Background image | Opacity
--- | --- | --- | ---
1 | rgb(0, 0, 0) | none | 1
2 | rgb(59, 16, 19) | none | 1

### Card 1

Observed text or placeholder: 24/11/2026  Queensland’s King River wins national 2026 Regional Exporter award The Central Queensland Wagyu business too

```css
article.group.relative {
  align-items: normal;
  backdrop-filter: none;
  background-color: rgb(246, 237, 232);
  background-image: none;
  border-bottom-color: rgb(229, 231, 235);
  border-bottom-style: solid;
  border-bottom-width: 0px;
  border-left-color: rgb(229, 231, 235);
  border-left-style: solid;
  border-left-width: 0px;
  border-radius: 0px;
  border-right-color: rgb(229, 231, 235);
  border-right-style: solid;
  border-right-width: 0px;
  border-top-color: rgb(229, 231, 235);
  border-top-style: solid;
  border-top-width: 0px;
  box-shadow: none;
  color: rgb(229, 36, 10);
  display: block;
  font-family: feijoa, serif;
  font-size: 14px;
  font-weight: 500;
  gap: normal;
  justify-content: normal;
  letter-spacing: normal;
  line-height: 22.75px;
  opacity: 1;
  padding-bottom: 48px;
  padding-left: 48px;
  padding-right: 48px;
  padding-top: 48px;
  text-transform: none;
}
```

Ancestor backgrounds (outermost first):

Layer | Background color | Background image | Opacity
--- | --- | --- | ---
1 | rgb(0, 0, 0) | none | 1
2 | rgb(235, 209, 186) | none | 1

## Layout measurements

Element | Width | Display | Columns | Gap | Padding (T R B L)
--- | --- | --- | --- | --- | ---
header | 1265px | block | none | normal | 0px 0px 0px 0px
main | 1265px | block | none | normal | 0px 0px 0px 0px
section | 1265px | flex | none | normal | 0px 0px 0px 0px
section | 1265px | block | none | normal | 80px 0px 80px 0px
section | 1265px | block | none | normal | 64px 0px 64px 0px
section | 1265px | block | none | normal | 64px 0px 64px 0px
section | 1265px | block | none | normal | 64px 0px 64px 0px
section | 1265px | block | none | normal | 80px 0px 80px 0px
section | 1265px | block | none | normal | 0px 0px 0px 0px
section | 1265px | block | none | normal | 80px 0px 80px 0px

## Responsive conditions

- `(min-resolution: 192dpi)`
- `screen and (max-width: 600px)`
- `(min-width: 640px)`
- `(min-width: 768px)`
- `(min-width: 1024px)`
- `(min-width: 1280px)`
- `(min-width: 1435px)`
- `(min-width: 1690px)`
- `(min-width: 2000px)`
- `(prefers-reduced-motion: reduce)`
- `(prefers-reduced-motion: no-preference)`
- `(forced-colors: active)`
- `(min-width: 768px) and (max-height: 860px)`
- `(min-width: 1024px) and (prefers-reduced-motion: no-preference)`
- `(min-width: 1024px) and (max-height: 860px)`
- `(min-width: 1024px) and (max-height: 720px)`
- `(max-width: 1023px)`
- `not all and (min-width: 768px)`
- `(max-width: 640px)`

## CSS custom properties

Names and values read from the root element; no new token names or ramps were generated.

Property | Value
--- | ---
--tw-ring-offset-shadow | 0 0 #0000
--wp--preset--gradient--midnight | linear-gradient(135deg,rgb(2,3,129) 0%,rgb(40,116,252) 100%)
--tw-ring-shadow | 0 0 #0000
--wp-admin-theme-color-darker-20 | #005a87
--wp--preset--font-size--large | 36px
--wp--preset--shadow--outlined | 6px 6px 0px -3px rgb(255, 255, 255), 6px 6px rgb(0, 0, 0)
--wp--preset--gradient--light-green-cyan-to-vivid-green-cyan | linear-gradient(135deg,rgb(122,220,180) 0%,rgb(0,208,130) 100%)
--wp--preset--color--vivid-purple | #9b51e0
--wp--preset--gradient--blush-light-purple | linear-gradient(135deg,rgb(255,206,236) 0%,rgb(152,150,240) 100%)
--wp--preset--aspect-ratio--16-9 | 16/9
--wp--preset--color--pale-pink | #f78da7
--wp-block-synced-color--rgb | 122,0,223
--wp-bound-block-color | #7a00df
--wp--preset--color--cyan-bluish-gray | #abb8c3
--wp--preset--gradient--electric-grass | linear-gradient(135deg,rgb(202,248,128) 0%,rgb(113,206,126) 100%)
--wp--preset--gradient--blush-bordeaux | linear-gradient(135deg,rgb(254,205,165) 0%,rgb(254,45,45) 50%,rgb(107,0,62) 100%)
--wp--preset--spacing--60 | 2.25rem
--wp--preset--color--vivid-green-cyan | #00d084
--wp--preset--shadow--deep | 12px 12px 50px rgba(0, 0, 0, 0.4)
--tw-border-spacing-x | 0
--wp-editor-canvas-background | #ddd
--tw-scale-y | 1
--wp-admin-theme-color-darker-20--rgb | 0,90,135
--wp--preset--spacing--40 | 1rem
--wp-admin-theme-color--rgb | 0,124,186
--wp-admin-theme-color | #007cba
--tw-ring-color | rgba(59,130,246,.5)
--wp--preset--aspect-ratio--3-2 | 3/2
--wp--preset--color--luminous-vivid-orange | #ff6900
--tw-translate-y | 0
--wp--preset--aspect-ratio--2-3 | 2/3
--wp--preset--font-size--x-large | 42px
--wp--preset--font-size--huge | 42px
--wp--preset--gradient--vivid-cyan-blue-to-vivid-purple | linear-gradient(135deg,rgb(6,147,227) 0%,rgb(155,81,224) 100%)
--wp--preset--font-size--normal | 16px
--tw-rotate | 0
--tw-ring-offset-color | #fff
--wp-admin-theme-color-darker-10--rgb | 0,107,160.5
--wp--preset--color--vivid-cyan-blue | #0693e3
--wp--preset--shadow--natural | 6px 6px 9px rgba(0, 0, 0, 0.2)
--wp--preset--spacing--30 | 0.67rem
--wp--preset--aspect-ratio--4-3 | 4/3
--wp--preset--spacing--50 | 1.5rem
--wp--preset--color--pale-cyan-blue | #8ed1fc
--tw-skew-x | 0
--wp--preset--font-size--small | 13px
--wp--preset--spacing--70 | 3.38rem
--tw-shadow | 0 0 #0000
--tw-translate-x | 0
--tw-ring-offset-width | 0px
--wp--preset--gradient--luminous-dusk | linear-gradient(135deg,rgb(255,203,112) 0%,rgb(199,81,192) 50%,rgb(65,88,208) 100%)
--wp--preset--color--luminous-vivid-amber | #fcb900
--wp-block-synced-color | #7a00df
--wp--preset--gradient--luminous-vivid-amber-to-luminous-vivid-orange | linear-gradient(135deg,rgb(252,185,0) 0%,rgb(255,105,0) 100%)
--tw-scroll-snap-strictness | proximity
--wp--preset--aspect-ratio--9-16 | 9/16
--wp--preset--color--vivid-red | #cf2e2e
--wp--preset--shadow--crisp | 6px 6px 0px rgb(0, 0, 0)
--wp--preset--color--light-green-cyan | #7bdcb5
--tw-scale-x | 1

## Capture coverage

- 1 stylesheet(s) could not be inspected. Computed styles are still measured.
- Sampling excludes hidden elements and Sitepeel tools. Offscreen rendered elements may be included. Counts refer to the sample, not the entire website.
- Colors are CSS values, not a screenshot pixel palette. Images, compositing and gradients can affect their visible appearance.
- Hover, focus, active states, other viewport sizes, iframe documents and shadow trees need separate captures.
- No inferred brand personality, invented colors, placeholder copy or unobserved code is presented as a page measurement.
- 1 canvas element(s) detected. CSS extraction does not expose canvas drawing, WebGL shaders or JavaScript animation internals.
