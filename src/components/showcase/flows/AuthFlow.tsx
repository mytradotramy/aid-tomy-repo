"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, BatteryFull, CheckCircle2, Lock, Mail, MailCheck, Signal, Wifi } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Modal, ModalClose, ModalContent } from "@/components/ui/Modal";
import { FormField } from "@/components/patterns/FormField";
import { TopBar } from "@/components/patterns/TopBar";
import { cn } from "@/lib/utils";
import styles from "./AuthFlow.module.css";
// Khung điện thoại dùng chung với TransferFlow để 2 flow đồng bộ.
import phone from "./TransferFlow.module.css";
import { usePhoneScale } from "./TransferFlow";

type Step = "login" | "forgot" | "success";

const STEPS: { id: Step; label: string }[] = [
  { id: "login", label: "Đăng nhập" },
  { id: "forgot", label: "Quên mật khẩu" },
  { id: "success", label: "Thành công" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const stepIndex = (s: Step) => STEPS.findIndex((x) => x.id === s);

function validateEmail(value: string) {
  if (!value.trim()) return "Vui lòng nhập email.";
  if (!EMAIL_RE.test(value)) return "Email không đúng định dạng.";
  return undefined;
}

// ponytail: dùng bàn phím thật của máy, chưa giả lập bàn phím iOS như TransferFlow.
export function AuthFlow() {
  const [{ step, back }, setNav] = useState<{ step: Step; back: boolean }>({ step: "login", back: false });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [phoneEl, setPhoneEl] = useState<HTMLDivElement | null>(null);
  const phoneScale = usePhoneScale();

  const currentIndex = stepIndex(step);

  const goTo = (next: Step) => {
    setErrors({});
    setNav((n) => ({ step: next, back: stepIndex(next) < stepIndex(n.step) }));
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    const next = {
      email: validateEmail(email),
      password: password.length < 8 ? "Mật khẩu tối thiểu 8 ký tự." : undefined,
    };
    setErrors(next);
    if (next.email || next.password) return;
    setLoading(true);
    await wait(1200);
    setLoading(false);
    setLoggedIn(true);
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    const emailError = validateEmail(email);
    setErrors({ email: emailError });
    if (emailError) return;
    setLoading(true);
    await wait(1200);
    setLoading(false);
    goTo("success");
  };

  const emailField = (hint?: string) => (
    <FormField
      label="Email"
      type="email"
      size="lg"
      autoComplete="email"
      placeholder="ban@congty.vn"
      leftIcon={<Mail />}
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      error={errors.email}
      hint={hint}
      required
    />
  );

  return (
    <div className={styles.root}>
      <aside className={styles.intro}>
        <Badge variant="brand">Feature Flow</Badge>
        <h2 className={styles.introTitle}>Xác thực tài khoản</h2>

        <ol className={styles.stepper}>
          {STEPS.map((s, i) => (
            <li
              key={s.id}
              className={cn(
                styles.step,
                i < currentIndex && styles.stepDone,
                i === currentIndex && styles.stepActive,
              )}
            >
              <span className={styles.stepIndex}>{i < currentIndex ? "✓" : i + 1}</span>
              {s.label}
            </li>
          ))}
        </ol>
      </aside>

      <div className={phone.stage}>
        <div ref={setPhoneEl} className={phone.phone} style={{ zoom: phoneScale }}>
          <div className={phone.statusBar} aria-hidden="true">
            <span>9:41</span>
            <span className={phone.statusIcons}>
              <Signal />
              <Wifi />
              <BatteryFull />
            </span>
          </div>

          <div key={step} className={cn(phone.view, back ? phone.slideBack : phone.slideForward)}>
            {step === "login" && (
              <form className={phone.screen} onSubmit={handleLogin} noValidate>
                <div className={phone.content}>
                  <CardHeader>
                    <div className={styles.iconBadge}>
                      <Lock aria-hidden="true" />
                    </div>
                    <CardTitle>Đăng nhập</CardTitle>
                    <CardDescription>Chào mừng trở lại! Nhập thông tin để tiếp tục.</CardDescription>
                  </CardHeader>
                  {emailField()}
                  <FormField
                    label="Mật khẩu"
                    type="password"
                    size="lg"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    leftIcon={<Lock />}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.password}
                    required
                    labelAction={
                      <button type="button" className={styles.link} onClick={() => goTo("forgot")}>
                        Quên mật khẩu?
                      </button>
                    }
                  />
                </div>
                <div className={phone.footer}>
                  <Button type="submit" size="lg" fullWidth loading={loading}>
                    {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                  </Button>
                </div>
              </form>
            )}

            {step === "forgot" && (
              <form className={phone.screen} onSubmit={handleForgot} noValidate>
                <TopBar title="Quên mật khẩu" onBack={loading ? undefined : () => goTo("login")} />
                <div className={phone.content}>
                  <CardDescription>
                    Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu.
                  </CardDescription>
                  {emailField("Liên kết có hiệu lực trong 15 phút.")}
                </div>
                <div className={phone.footer}>
                  <Button type="submit" size="lg" fullWidth loading={loading}>
                    {loading ? "Đang gửi..." : "Gửi liên kết"}
                  </Button>
                </div>
              </form>
            )}

            {step === "success" && (
              <div className={phone.screen}>
                <div className={cn(phone.content, phone.centered)}>
                  <div className={cn(styles.iconBadge, styles.iconSuccess)}>
                    <MailCheck aria-hidden="true" />
                  </div>
                  <CardHeader className={styles.successHeader}>
                    <CardTitle>Kiểm tra hộp thư</CardTitle>
                    <CardDescription>
                      Đã gửi liên kết đặt lại mật khẩu tới <strong>{email}</strong>.
                    </CardDescription>
                  </CardHeader>
                  <Badge variant="success" dot>
                    Gửi thành công
                  </Badge>
                </div>
                <div className={phone.footer}>
                  <Button size="lg" fullWidth leftIcon={<ArrowLeft />} onClick={() => goTo("login")}>
                    Quay lại đăng nhập
                  </Button>
                </div>
              </div>
            )}
          </div>
          {loggedIn && <div className={phone.scrim} />}
        </div>
      </div>

      {/* modal={false}: modal mặc định khoá cuộn body làm trang nhảy; lớp phủ tự vẽ bằng .scrim như TransferFlow */}
      <Modal modal={false} open={loggedIn} onOpenChange={setLoggedIn}>
        <ModalContent
          size="sm"
          container={phoneEl}
          className={styles.modal}
          title="Đăng nhập thành công"
          description={`Xin chào ${email}! Đây là bản demo nên không có trang tiếp theo.`}
          footer={
            <ModalClose asChild>
              <Button size="lg" fullWidth leftIcon={<CheckCircle2 />}>
                Tuyệt vời
              </Button>
            </ModalClose>
          }
        />
      </Modal>
    </div>
  );
}
