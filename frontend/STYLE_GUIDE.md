# Ammoknights website style guide

Every page is built from the same shared pieces, so pages look alike and new
ones need little or no new CSS.

## Where the styles live

| File | What's in it |
|---|---|
| `src/css/globle.css` | Colors ("Steel Navy"), font, spacing and size variables, and base element styles. **Change the look of the whole site here.** |
| `src/css/layout.css` | The shared building blocks below. Use these first. |
| `src/css/header.css`, `dropdown.css` | The site header. |
| `src/css/<page>.css` | Only the parts that are unique to one page (e.g. the About timeline). Keep these small. |

New CSS files must be imported in `src/main.jsx`, after `layout.css`.

## Starting a new page

1. Copy this template into `src/pages/MyPage.jsx`.
2. Add a route for it in `src/main.jsx`.
3. Add a link in `src/components/Header.jsx` if it should be in the menu.

```jsx
import Header from "../components/Header"
import Footer from "../components/Footer"

export default function MyPage() {
  return (
    <main className="page">
      <Header />

      {/* Simple title at the top (use a pageHero instead for a big hero) */}
      <section className="section pageTop">
        <div className="container">
          <div className="pageIntro">
            <span className="eyebrow">Small label</span>
            <h1>Page Title</h1>
            <p>A sentence or two about this page.</p>
          </div>
        </div>
      </section>

      {/* A section with a heading and three cards */}
      <section className="section alt">
        <div className="container">
          <div className="sectionHeading">
            <span className="eyebrow">Section label</span>
            <h2>Section <span className="accent">Title</span></h2>
            <p>Optional intro text.</p>
          </div>

          <div className="grid cols-3">
            <div className="card hover">
              <span className="eyebrow">01</span>
              <h3>Card title</h3>
              <p>Card text.</p>
            </div>
            {/* ...more cards */}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
```

## The building blocks

### Page structure
| Class | Use it for |
|---|---|
| `page` | The `<main>` that wraps every page. |
| `section` | Each full-width band of a page. Gives standard spacing. |
| `section alt` | A slightly darker band. Alternate it with plain `section`s. |
| `section blue` | A navy band with a glow. Use for highlights; the footer uses it. |
| `pageTop` | Add to the first section when a page has no hero, so it clears the header. |
| `container` | Centers content at the standard width. `container narrow` for reading text. |

### Headings and text
| Class | Use it for |
|---|---|
| `eyebrow` | The small blue uppercase label above a heading. |
| `accent` | The blue part of a two-tone heading. |
| `sectionHeading` | Wrapper for eyebrow + `h2` + `p` at the top of a section. Centered; add `left` to left-align. |
| `pageIntro` | Wrapper for eyebrow + `h1` + `p` at the top of a simple page. |
| `lead` | A larger intro paragraph. |
| `prose` | Wrapper for several paragraphs of body text (adds spacing between them). |
| `textLink` | A blue inline link, e.g. `Learn more →`. |

### Big hero at the top of a page
```jsx
<section className="pageHero">            {/* add "center" to center it */}
  <img className="pageHeroImage" src="/teamphotos/pit.jpg" alt="" />  {/* optional photo */}
  <div className="pageHeroShade" />                                   {/* needed with a photo */}
  <div className="pageHeroContent">
    <span className="eyebrow">Label</span>
    <h1>Main Title <span className="accent">Blue Line.</span></h1>
    <p className="lead">Short description.</p>
    <div className="buttonRow">
      <Link className="btn" to="/sponsors/become">Primary</Link>
      <Link className="btn secondary" to="/contact">Secondary</Link>
    </div>
  </div>
</section>
```

### Buttons
| Class | Use it for |
|---|---|
| `btn` | Main action (solid blue). Works on `<Link>`, `<a>` and `<button>`. |
| `btn secondary` | Second action (outlined). |
| `btn full` | Full-width button (e.g. in a form). |
| `buttonRow` | Puts buttons in a row with even spacing. Add `center` to center them. |

### Cards and layout
| Class | Use it for |
|---|---|
| `card` | A bordered box. |
| `card hover` | Lifts and turns blue on hover (for clickable or highlighted items). |
| `card featured` | Blue-tinted card to make one stand out. |
| `badge` | Small rounded label like "Featured". |
| `grid cols-2` / `cols-3` / `cols-4` | Columns of cards. Drops to 2 columns on tablets and 1 on phones. `grid` alone fits as many as there's room for. |
| `split` | Two side-by-side columns (e.g. text + photo). Stacks on phones. Add `top` to align to the top. |
| `photo` | A rounded photo with a shadow. |
| `videoFrame` | Wrap a YouTube `<iframe>` to keep it 16:9. |

### Forms
```jsx
<form className="form card">
  <div className="formRow">           {/* two fields side by side */}
    <label>Name <input name="name" /></label>
    <label>Email <input type="email" name="email" /></label>
  </div>
  <label>Message <textarea name="message" /></label>
  <button className="btn full" type="submit">Send</button>
  <p className="formNote">Small print under the form.</p>
</form>
```

## Rules of thumb

- **Use the variables, not raw colors.** Write `var(--accent)`, `var(--surface)`,
  `var(--text-soft)` and so on (all listed at the top of `globle.css`). Never
  hard-code a hex color in a page file.
- **Reach for a building block before writing CSS.** Only add page CSS for
  something genuinely unique, and give it a clear name.
- **Headings:** one `h1` per page, `h2` for section titles, `h3` for cards.
- **Alternate backgrounds:** `section`, `section alt`, `section`, ... reads well.
  Use `section blue` sparingly.
