import SectionHeading from "@/components/SectionHeading";
import { workflow } from "@/lib/content";

export default function Workflow() {
  return (
    <section className="section bg-[#FBFCFB]">
      <div className="container">
        <SectionHeading title={workflow.title} strong={workflow.strong} />

        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {workflow.steps.map((step) => (
            <li key={step.title} className="border-t-2 border-navy-deep pt-4">
              <p className="text-[15px] text-teal-deep">{step.when}</p>
              <h3 className="mt-1 text-[1.2rem] font-bold text-navy-deep">{step.title}</h3>
              <p className="mt-2.5 text-[15.5px] leading-[1.6] text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
