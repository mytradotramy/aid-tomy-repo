"use client";

import { useEffect, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Blocks, Layers, Moon, Palette, Sun, Workflow } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { TokenShowcase } from "@/components/showcase/foundations/TokenShowcase";
import { ComponentGallery } from "@/components/showcase/gallery/ComponentGallery";
import { AuthFlow } from "@/components/showcase/flows/AuthFlow";
import { TransferFlow } from "@/components/showcase/flows/TransferFlow";
import styles from "./page.module.css";

const TABS = [
  { value: "foundations", label: "Foundations", icon: Palette },
  { value: "components", label: "Components", icon: Blocks },
  { value: "flows", label: "Feature Flows", icon: Workflow },
] as const;

export default function Home() {
  const [isDark, setIsDark] = useState(false);

  // Đồng bộ state với class đã được script trong layout áp sẵn.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc trạng thái DOM một lần khi mount
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* bỏ qua khi storage bị chặn */
    }
    setIsDark(next);
  };

  return (
    <Tabs.Root defaultValue="foundations" className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brand}>
            <span className={styles.logo}>
              <Layers aria-hidden="true" />
            </span>
            <div>
              <h1 className={styles.title}>AID Design System</h1>
              <p className={styles.subtitle}>CSS Modules · CSS Variables · Token 2 tầng</p>
            </div>
            <Badge variant="brand" size="sm">
              v0.1
            </Badge>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleTheme}
            leftIcon={isDark ? <Sun /> : <Moon />}
            aria-label={isDark ? "Chuyển sang Light Mode" : "Chuyển sang Dark Mode"}
          >
            {isDark ? "Light" : "Dark"}
          </Button>
        </div>

        <Tabs.List className={styles.tabList} aria-label="Khu vực trình diễn">
          {TABS.map(({ value, label, icon: Icon }) => (
            <Tabs.Trigger key={value} value={value} className={styles.tabTrigger}>
              <Icon aria-hidden="true" />
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </header>

      <main className={styles.main}>
        <Tabs.Content value="foundations" className={styles.tabContent}>
          <TokenShowcase />
        </Tabs.Content>
        <Tabs.Content value="components" className={styles.tabContent}>
          <ComponentGallery />
        </Tabs.Content>
        <Tabs.Content value="flows" className={styles.tabContent}>
          <div className={styles.flowStack}>
            <TransferFlow />
            <AuthFlow />
          </div>
        </Tabs.Content>
      </main>
    </Tabs.Root>
  );
}
