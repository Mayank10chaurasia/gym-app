import React from "react";
import PublicFormLayout, {
  publicField,
  publicButton,
} from "./PublicFormLayout";
import EnquiryForm from "../../components/ui/EnquiryForm";
export default function Enquiry() {
  return (
    <PublicFormLayout originalFit
      image="/images/contact-us-form.jpg"
      heading="We are here"
      accentHeading="for you."
      description="Memberships, training, facilities or your next step. Our team is here to help."
      title="Get in touch"
      subtitle="Send an enquiry and receive a response from our gym team."
    >
      <EnquiryForm publicForm field={publicField} button={publicButton} />
    </PublicFormLayout>
  );
}
