import PhotoCollage from './PhotoCollage.jsx';

// The approved introduction and source link surround the updated photograph field.
export default function About() {
  return (
    <section className={"section reading about-section"} id={"about"} aria-labelledby={"about-title"}>
      {"\n"}
      <header className={"section-heading"}>
        <h2 id={"about-title"}>
          {"About"}
        </h2>
      </header>
      {"\n"}
      <div className={"about-intro"}>
        <p>
          {"I help SaaS teams connect sales, pricing, quoting and billing. I bring 19 years of experience, including 12 years in the US."}
        </p>
        <p>
          {"I now advise through LetsAimIt from Bengaluru. I work with US, European and Indian teams."}
        </p>
      </div>
      {"\n"}
      <PhotoCollage />
      {"\n"}
      <p className={"photo-source"}>
        <a href={"https://letsaimit.com/coach/"}>
          {"Coaching with LetsAimIt"}
        </a>
      </p>
      {"\n"}
    </section>
  );
}
