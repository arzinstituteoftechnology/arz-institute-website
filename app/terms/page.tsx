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
          <h2>Services &amp; estimates</h2>
          <p>Price estimates shown on this website are approximate. The final price is confirmed in writing before work begins.</p>
          <h2>Payments</h2>
          <p>Projects normally start with an advance payment, with the balance on delivery, unless agreed otherwise in writing.</p>
          <h2>Delivery &amp; revisions</h2>
          <p>Delivery timelines are agreed per project. Reasonable revisions within the agreed scope are included; new features are quoted separately.</p>
          <h2>Support</h2>
          <p>We provide after-delivery support as agreed in your project package. Contact us any time on WhatsApp 0308 5366339.</p>
          <h2>Contact</h2>
          <p>ARZ Institute of Technology, Purana Chawinda Road, near Eliya Gym, Zafarwal, District Narowal. Email: arzinstituteoftechnology@gmail.com</p>
        </div>
      </section>
    </>
  );
}
