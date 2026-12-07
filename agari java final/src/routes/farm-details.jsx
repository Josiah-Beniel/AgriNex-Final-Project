import { createFileRoute } from "@tanstack/react-router";
import FormWizard from "@/components/forms/FormWizard";
export const Route = createFileRoute("/farm-details")({
    component: FarmDetails,
});
function FarmDetails() {
    return <FormWizard />;
}
