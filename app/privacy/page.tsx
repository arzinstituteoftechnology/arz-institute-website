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
          <h2>What we collect</h2>
          <p>When you fill our quote form, we collect your name, phone/WhatsApp number, the service you need and your project details — only so we can contact you about your project.</p>
          <h2>How we use it</h2>
          <p>Your details are used only to reply to your enquiry and provide our services. We do not sell or share your personal information with third parties for marketing.</p>
          <h2>Storage</h2>
          <p>Enquiries are stored securely in our database and are accessible only to our team.</p>
          <h2>Your rights</h2>
          <p>You can ask us any time to update or delete your information by contacting us on WhatsApp 0308 5366339 or email arzinstituteoftechnology@gmail.com.</p>
        </div>
      </section>
    </>
  );
}
