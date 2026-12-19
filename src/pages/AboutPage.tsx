export default function AboutPage() {
  return (
    <section className="prose">
      <h1>About</h1>
      <p>
        Bestiary is a fast, searchable reference of the monsters in the Dungeons &amp; Dragons 5th
        edition System Reference Document, with stat blocks laid out the way they appear at the
        table.
      </p>
      <p>
        It is a solo project by Tomasz Grześkowiak. The idea grew out of a group assignment at VIA
        University College; this version is written from scratch.
      </p>
      <p>
        The code, and how “similar monsters” are chosen and checked, is on{' '}
        <a href="https://github.com/tomasz-grzeskowiak/dnd-bestiary">GitHub</a>.
      </p>
    </section>
  )
}
