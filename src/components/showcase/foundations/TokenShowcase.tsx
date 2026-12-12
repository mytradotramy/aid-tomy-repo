"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import styles from "./TokenShowcase.module.css";

/* ---------- Danh sách token hiển thị ---------- */
const scale = (prefix: string, steps: (number | string)[]) => steps.map((s) => `--${prefix}-${s}`);

const PRIMITIVE_COLORS: { group: string; tokens: string[] }[] = [
  { group: "Neutral", tokens: scale("neutral", [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) },
  { group: "Brand", tokens: scale("brand", [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]) },
  { group: "Red", tokens: scale("red", [50, 100, 400, 500, 600, 700, 900]) },
  { group: "Green", tokens: scale("green", [50, 100, 400, 500, 600, 700, 900]) },
  { group: "Amber", tokens: scale("amber", [50, 100, 400, 500, 600, 700, 900]) },
  { group: "Blue", tokens: scale("blue", [50, 100, 400, 500, 600, 700, 900]) },
];

const SEMANTIC_COLORS: { group: string; tokens: string[] }[] = [
  {
    group: "Surface",
    tokens: [
      ...["canvas", "card", "raised", "subtle", "inverse", "overlay", "glass", "keypad", "camera"].map((t) => `--color-surface-${t}`),
      "--color-scrim",
      "--color-on-scrim",
    ],
  },
  {
    group: "Text",
    tokens: ["primary", "secondary", "tertiary", "disabled", "inverse", "on-action", "on-destructive", "link", "error", "success"].map(
      (t) => `--color-text-${t}`,
    ),
  },
  {
    group: "Border",
    tokens: [
      "--color-border-default",
      "--color-border-strong",
      "--color-border-focus",
      "--color-border-error",
      "--color-focus-ring",
    ],
  },
  {
    group: "Action",
    tokens: [
      "primary",
      "primary-hover",
      "secondary",
      "secondary-hover",
      "destructive",
      "destructive-hover",
      "disabled",
    ].map((t) => `--color-action-${t}`),
  },
  {
    group: "Feedback",
    tokens: ["neutral", "brand", "success", "warning", "danger", "info"].flatMap((t) => [
      `--color-feedback-${t}-bg`,
      `--color-feedback-${t}-fg`,
    ]),
  },
];

const TYPE_SCALE = [
  { token: "--text-amount", primitive: "--font-size-4xl", sample: "500,000" },
  { token: "--text-display", primitive: "--font-size-3xl", sample: "Display — Thiết kế nhất quán" },
  { token: "--text-heading", primitive: "--font-size-2xl", sample: "Heading — Hệ thống thiết kế" },
  { token: "--text-title", primitive: "--font-size-xl", sample: "Title — Tiêu đề thẻ" },
  { token: "--text-title-sm", primitive: "--font-size-lg", sample: "Title SM — Tiêu đề nhỏ" },
  { token: "--text-body", primitive: "--font-size-md", sample: "Body — Nội dung chính của trang." },
  { token: "--text-body-sm", primitive: "--font-size-sm", sample: "Body SM — Nội dung phụ, label, nút." },
  { token: "--text-caption", primitive: "--font-size-xs", sample: "Caption — Chú thích, hint, badge." },
];

const SPACING = scale("space", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
const RADII = [
  { token: "--radius-sm", semantic: "" },
  { token: "--radius-md", semantic: "" },
  { token: "--radius-lg", semantic: "--radius-control" },
  { token: "--radius-xl", semantic: "" },
  { token: "--radius-2xl", semantic: "--radius-card" },
  { token: "--radius-3xl", semantic: "--radius-modal" },
  { token: "--radius-full", semantic: "--radius-pill" },
];

const ALL_TOKENS = [
  ...PRIMITIVE_COLORS.flatMap((g) => g.tokens),
  ...SEMANTIC_COLORS.flatMap((g) => g.tokens),
  ...TYPE_SCALE.flatMap((t) => [t.token, t.primitive]),
  ...SPACING,
  ...RADII.map((r) => r.token),
];

/** Đọc giá trị computed của token, tự cập nhật khi đổi Light/Dark. */
function useTokenValues(tokens: string[]) {
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const read = () => {
      const cs = getComputedStyle(document.documentElement);
      setValues(Object.fromEntries(tokens.map((t) => [t, cs.getPropertyValue(t).trim()])));
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [tokens]);

  return values;
}

function Swatch({ token, value }: { token: string; value?: string }) {
  return (
    <div className={styles.swatch}>
      <div className={styles.swatchColor} style={{ background: `var(${token})` }} />
      <div className={styles.swatchMeta}>
        <code className={styles.tokenName}>{token}</code>
        <span className={styles.tokenValue}>{value || "—"}</span>
      </div>
    </div>
  );
}

export function TokenShowcase() {
  const values = useTokenValues(ALL_TOKENS);

  return (
    <div className={styles.root}>
      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Màu Primitives</h2>
          <Badge variant="neutral">primitives.css</Badge>
        </header>
        <p className={styles.sectionLead}>
          Giá trị thô, đặt tên theo bản chất. Không dùng trực tiếp trong component.
        </p>
        {PRIMITIVE_COLORS.map((group) => (
          <div key={group.group} className={styles.group}>
            <h3 className={styles.groupTitle}>{group.group}</h3>
            <div className={styles.primitiveRow}>
              {group.tokens.map((t) => (
                <div key={t} className={styles.chip}>
                  <div className={styles.chipColor} style={{ background: `var(${t})` }} />
                  <code className={styles.chipName}>{t.replace(/^--[a-z]+-/, "")}</code>
                  <span className={styles.chipValue}>{values[t]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Màu Semantic</h2>
          <Badge variant="brand">semantic.css</Badge>
        </header>
        <p className={styles.sectionLead}>
          Token theo ngữ cảnh — giá trị bên dưới thay đổi khi bạn chuyển Light / Dark.
        </p>
        {SEMANTIC_COLORS.map((group) => (
          <div key={group.group} className={styles.group}>
            <h3 className={styles.groupTitle}>{group.group}</h3>
            <div className={styles.swatchGrid}>
              {group.tokens.map((t) => (
                <Swatch key={t} token={t} value={values[t]} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <header className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Typography</h2>
        </header>
        <div className={styles.typeList}>
          {TYPE_SCALE.map((t) => (
            <div key={t.token} className={styles.typeRow}>
              <div className={styles.typeMeta}>
                <code className={styles.tokenName}>{t.token}</code>
                <span className={styles.tokenValue}>
                  {t.primitive} · {values[t.primitive]}
                </span>
              </div>
              <p className={styles.typeSample} style={{ fontSize: `var(${t.token})` }}>
                {t.sample}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className={styles.twoCol}>
        <section className={styles.section}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Spacing</h2>
          </header>
          <div className={styles.spaceList}>
            {SPACING.map((t) => (
              <div key={t} className={styles.spaceRow}>
                <code className={styles.tokenName}>{t}</code>
                <div className={styles.spaceBar} style={{ width: `var(${t})` }} />
                <span className={styles.tokenValue}>{values[t]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Radius</h2>
          </header>
          <div className={styles.radiusGrid}>
            {RADII.map((r) => (
              <div key={r.token} className={styles.radiusItem}>
                <div className={styles.radiusBox} style={{ borderRadius: `var(${r.token})` }} />
                <code className={styles.tokenName}>{r.token}</code>
                {r.semantic && <code className={styles.tokenAlias}>{r.semantic}</code>}
                <span className={styles.tokenValue}>{values[r.token]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
