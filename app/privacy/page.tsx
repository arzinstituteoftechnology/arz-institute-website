import Nav from "@/components/Nav";

export const metadata = { title: "Privacy Policy | ARZ Institute of Technology" };

export default function Privacy() {
  return (
    <>
      <Nav />
      <section className="section">
        <div className="container legal">
          <h1 className="section-title left">Privacy Policy</h1>
          <p>ARZ Institute of Technology, Zafarwal, respects your privacy.</p>
          <p><strong>Last updated: 21 December 2026</strong></p>
          <h2>What we collect</h2>
          <p>When you fill our quote form, we collect your name, phone/WhatsApp number, the service you need and your project details — only so we can contact you about your project.</p>
          <h2>How we use it</h2>
          <p>Your details are used only to reply to your enquiry and provide our services. We do not sell or share your personal information with third parties for marketing.</p>
          <h2>Storage &amp; retention</h2>
          <p>Enquiries are stored securely in our database and are accessible only to our team. We keep enquiry details for up to 12 months so we can follow up on your project, after which they are deleted. If you become a client, your project records are kept for as long as we provide services to you.</p>
          <h2>Cookies &amp; analytics</h2>
          <p>Our website uses only essential browser storage (for example, remembering your sound preference). We do not use advertising trackers on this website.</p>
          <h2>Your rights</h2>
          <p>You can ask us any time to update or delete your information by contacting us on WhatsApp 0308 5366339 or email arzinstituteoftechnology@gmail.com.</p>
        </div>
      </section>
    </>
  );
}
