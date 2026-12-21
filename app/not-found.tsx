import Nav from "@/components/Nav";

export const metadata = { title: "Page Not Found | ARZ Institute of Technology" };

export default function NotFound() {
  return (
    <>
      <Nav />
      <section className="section">
        <div className="container not-found">
          <p className="not-found-code">404</p>
          <h1 className="section-title">Ye page nahi mila</h1>
          <p className="section-sub">
            Jo page aap dhoond rahe hain wo maujood nahi — shayad link purana
            hai. Home page se shuru karein ya WhatsApp par baat karein.
          </p>
          <div className="not-found-actions">
            <a className="btn btn-primary btn-lg" href="/">
              Home page par jayein
            </a>
            <a
              className="btn btn-ghost btn-lg"
              href="https://wa.me/923085366339?text=Assalam-o-Alaikum!%20Mujhe%20website%2Fsoftware%20banwana%20hai."
              target="_blank"
              rel="noopener"
            >
              WhatsApp karein
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
