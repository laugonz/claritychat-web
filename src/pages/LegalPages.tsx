import { useLocale } from "../i18n";
import { PageFrame } from "../components";
import { SITE } from "../data";

function LegalLayout({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <PageFrame>
      <main className="legal-page">
        <div className="shell legal-copy">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {children}
        </div>
      </main>
    </PageFrame>
  );
}

export function PrivacyPage() {
  const { t } = useLocale();
  return (
    <LegalLayout eyebrow={t("Last updated December 30, 2026")} title={t("Privacy policy")}>
      <p className="legal-lead">{t("Clarity Chat processes the screenshots you choose to analyze. It does not use your conversations as an advertising product.")}</p>
      <h2>{t("Conversation analysis")}</h2>
      <p>{t("Selected screenshots are sent securely to Clarity Chat’s analysis service so the app can extract visible messages and produce a report. The published Clarity Chat privacy commitment states that conversations are processed once and are not stored, shared, reused or sold for advertising.")}</p>
      <p>{t("Only upload material you have a lawful right to use. Crop names, phone numbers and unrelated personal information when they are not needed for your question.")}</p>
      <h2>{t("Whole-chat report (web)")}</h2>
      <p>{t("When you upload a WhatsApp export on claritychat.app, the file is read and the statistics are calculated in your browser. The chat file is not uploaded to our servers.")}</p>
      <p>{t("Only if you ask for the written report, a selection of messages and the statistics are sent to our server and to Anthropic (Claude) to write it. The selection is not stored or used to train models. The finished report is kept for 30 days so you can open it with its private link, and then deleted.")}</p>
      <p>{t("The selection also stays in your own browser until the full report is written, for 30 days at most, because we only write the full report once you have paid for it.")}</p>
      <p>{t("Web payments are processed by Stripe. Clarity Chat does not receive your card details. Stripe sends you the receipt and invoice by email.")}</p>
      <p>{t("After a purchase we use the email you give Stripe once, to send you the link to your report. It is sent through Resend (EU servers) and we don't keep it or use it for marketing.")}</p>
      <p>{t("If you ask us to email you the link, we use your address for that message and one reminder at most, and then delete it. A fingerprint of it (a code that does not show the address) stays with the report.")}</p>
      <p>{t("If you get a free report for sharing a card, we keep a fingerprint of your IP address, and of your email if you gave it, for 12 months. We use it only to give one free report per person. The card is made on your device and shows no names or messages.")}</p>
      <h2>{t("Information on your device")}</h2>
      <p>{t("The app may keep settings, usage limits and purchase entitlement information needed to operate. Apple processes App Store purchases and subscriptions; Clarity Chat does not receive your payment-card details.")}</p>
      <h2>{t("Service providers")}</h2>
      <p>{t("Clarity Chat relies on infrastructure and AI service providers to process an analysis, deliver app configuration and verify purchases. They receive only the information required to perform those functions under their applicable terms and privacy obligations.")}</p>
      <h2>{t("Analytics and ad measurement (iPhone app)")}</h2>
      <p>{t("The iPhone app uses Firebase (Google) for analytics and crash reports, and Superwall to show and manage subscription offers. They receive usage events, such as which screens and features are opened, and technical information about the device and the app. They never receive the content of your conversations.")}</p>
      <p>{t("To measure our own ads on Facebook and Instagram, the app sends Meta a few events: that it was installed and opened, some steps in using it (for example, opening Wrapped) and when a trial or purchase starts, with the product and its price. We do not ask for permission to track you, do not collect your advertising identifier (IDFA) and never share your conversations or screenshots with Meta. Install attribution uses Apple’s SKAdNetwork.")}</p>
      <p>{t("How Meta uses this information is explained in Meta’s privacy policy:")}{" "}<a href="https://www.facebook.com/privacy/policy/" rel="noopener">facebook.com/privacy/policy</a></p>
      <p>{t("In the EU and the UK we rely on our legitimate interest in understanding how the app is used and measuring our advertising. You can object at any time by emailing us, and you can manage how Meta uses activity from other apps in your Facebook or Instagram settings.")}</p>
      <h2>{t("No advertising sale")}</h2>
      <p>{t("Clarity Chat does not sell conversation content or personal data to advertisers and does not reuse uploaded conversations for advertising.")}</p>
      <h2>{t("Children and sensitive content")}</h2>
      <p>{t("Do not upload intimate, medical, financial or identifying content that is not necessary. Clarity Chat is not designed for collecting children’s personal information.")}</p>
      <h2>{t("Contact")}</h2>
      <p>{t("For privacy questions, email")}{" "}<a href={`mailto:${SITE.email}?subject=Clarity%20Chat%20privacy`}>{SITE.email}</a>{t(".")}</p>
    </LegalLayout>
  );
}

export function TermsPage() {
  const { t } = useLocale();
  return (
    <LegalLayout eyebrow={t("Last updated August 26, 2026")} title={t("Terms of use")}>
      <p className="legal-lead">{t("Clarity Chat is a personal reflection tool. It does not replace professional advice or direct communication.")}</p>
      <h2>{t("Personal and lawful use")}</h2>
      <p>{t("You may use Clarity Chat to analyze conversations for your own lawful purposes. You are responsible for having the right to upload the screenshots you select and for avoiding unnecessary personal information.")}</p>
      <h2>{t("Automated insights")}</h2>
      <p>{t("Reports are generated with automated language and image analysis. They may be incomplete or wrong. Clarity Chat cannot determine another person’s private intent, diagnose a person or relationship, or guarantee an outcome.")}</p>
      <h2>{t("Health, safety and professional advice")}</h2>
      <p>{t("Clarity Chat is not therapy, medical care, legal advice or emergency support. Do not make a high-stakes safety, health or legal decision solely from an app report. Contact an appropriate professional or local support service.")}</p>
      <h2>{t("Purchases and subscriptions")}</h2>
      <p>{t("Apple processes all in-app purchases. Any subscription renews according to the terms shown by Apple before confirmation and can be managed through your Apple account. Apple’s standard end-user license agreement also applies.")}</p>
      <h2>{t("Web purchases and right of withdrawal")}</h2>
      <p>{t("The written report is a one-time purchase of digital content, prices include VAT. It is delivered immediately after payment, so by buying you agree to receive it straight away and acknowledge that you lose the 14-day right of withdrawal once it is shown. If something went wrong (for example, you were charged and the report did not open), write to us and we will fix it or refund you.")}</p>
      <h2>{t("Availability")}</h2>
      <p>{t("Features may change as the app is improved. We may restrict abusive or unlawful use and cannot promise uninterrupted access to every analysis service.")}</p>
      <h2>{t("Contact")}</h2>
      <p>{t("Questions about these terms can be sent to")}{" "}<a href={`mailto:${SITE.email}?subject=Clarity%20Chat%20terms`}>{SITE.email}</a>{t(".")}</p>
    </LegalLayout>
  );
}

export function SupportPage() {
  const { t } = useLocale();
  return (
    <LegalLayout eyebrow={t("Clarity Chat support")} title={t("How can we help?")}>
      <p className="legal-lead">{t("If an analysis failed, a purchase is missing or something in the app does not look right, send us the details below.")}</p>
      <h2>{t("Contact")}</h2>
      <p>{t("Email")}{" "}<a href={`mailto:${SITE.email}?subject=Clarity%20Chat%20support`}>{SITE.email}</a>{t(". Include your device model, iOS version and a short description of what happened. Do not attach private chat screenshots unless we specifically ask for a redacted example.")}</p>
      <h2>{t("Restore a purchase")}</h2>
      <p>{t("Open Clarity Chat and use the restore option on the purchase screen. Confirm that the device is signed into the same Apple account used for the original purchase.")}</p>
      <h2>{t("Analysis is taking too long")}</h2>
      <p>{t("Use clear screenshots, keep the app open and try a smaller set if the connection is slow. Up to four images are supported, but one or two consecutive screenshots may be enough for a focused question.")}</p>
      <h2>{t("Urgent relationship or safety concerns")}</h2>
      <p>{t("Support cannot provide crisis care or assess abuse. If you are in immediate danger, contact local emergency services. For relationship-abuse concerns, use a trusted local hotline or advocate from a safe device.")}</p>
    </LegalLayout>
  );
}
