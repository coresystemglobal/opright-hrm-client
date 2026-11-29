import { Motion } from "@/components/motion/Motion";

// Full-screen flows have no app shell, so they host the motion layer themselves.
export default function FlowTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div id="content" className="page-enter">
      {children}
      <Motion />
    </div>
  );
}
