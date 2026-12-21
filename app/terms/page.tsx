import Nav from "@/components/Nav";

export const metadata = { title: "Terms of Service | ARZ Institute of Technology" };

export default function Terms() {
  return (
    <>
      <Nav />
      <section className="section">
        <div className="container legal">
          <h1 className="section-title left">Terms of Service</h1>
          <p>By using our website and services, you agree to these terms.</p>
          <p><strong>Last updated: 21 December 2026</strong></p>
          <h2>Services &amp; estimates</h2>
          <p>Price estimates shown on this website are approximate. The final price is confirmed in writing before work begins.</p>
          <h2>Payments, advance &amp; refunds</h2>
          <p>Projects start with an advance payment (agreed in writing before work begins), with the balance payable on delivery, unless agreed otherwise in writing. Every payment is receipted. If we have not started work, your advance is refundable in full. Once work has started, the advance covers work already done; if a project is cancelled midway, any amount beyond the value of completed work is refunded. Domain, hosting and other third-party purchases made on your behalf are non-refundable once registered/activated, and are registered in your name wherever possible.</p>
          <h2>Delivery &amp; revisions</h2>
          <p>Delivery timelines are agreed per project before work begins. Reasonable revisions within the agreed scope are included in the price; new features or changes outside the agreed scope are quoted separately and only done after your approval.</p>
          <h2>Support</h2>
          <p>We provide after-delivery support as agreed in your project package. Contact us any time on WhatsApp 0308 5366339.</p>
          <h2>Contact</h2>
          <p>ARZ Institute of Technology, Purana Chawinda Road, near Eliya Gym, Zafarwal, District Narowal. Email: arzinstituteoftechnology@gmail.com</p>
        </div>
      </section>
    </>
  );
}
