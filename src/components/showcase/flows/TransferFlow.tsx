"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  ArrowLeftRight,
  BatteryFull,
  Bell,
  Check,
  Clock,
  Flashlight,
  FlashlightOff,
  History,
  House,
  ImagePlus,
  LoaderCircle,
  QrCode,
  ScanFace,
  Signal,
  TriangleAlert,
  UserRound,
  Wifi,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardTitle } from "@/components/ui/Card";
import { Modal, ModalContent } from "@/components/ui/Modal";
import { AmountDisplay } from "@/components/ui/AmountDisplay";
import { DetailRow } from "@/components/ui/DetailRow";
import { TransactionItem, type TransactionItemProps } from "@/components/ui/TransactionItem";
import { OtpInput } from "@/components/ui/OtpInput";
import { NumPad, type NumPadKey } from "@/components/ui/NumPad";
import { FormField } from "@/components/patterns/FormField";
import { TopBar } from "@/components/patterns/TopBar";
import { BottomNav } from "@/components/patterns/BottomNav";
import { AccountCard } from "@/components/patterns/AccountCard";
import { readVnd } from "@/lib/vnd";
import { cn } from "@/lib/utils";
// Intro + stepper dùng chung style với AuthFlow để 2 flow trông đồng bộ.
import flowStyles from "./AuthFlow.module.css";
import styles from "./TransferFlow.module.css";

/* Bám product/prd.md + product/srs.md (DE04 Chuyển khoản QR). Mã BR/MSG/SCR ghi kèm để đối chiếu. */

type Step = "home" | "qr" | "amount" | "warning" | "duplicate" | "review" | "processing" | "result";
type KeyboardTarget = "amount" | "note" | "pin";
type Scenario = "ok" | "fraud" | "fail" | "unknown" | "noBalance" | "face" | "duplicate" | "pinLock";
type Result = "ok" | "fail" | "unknown";
type Sent = { amount: number; at: number; result: Result };

/* Bàn phím chữ (QWERTY) giả lập iOS.
   ponytail: không gõ dấu tiếng Việt (Telex/VNI); nội dung chuyển khoản thường không dấu. */
const LETTER_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** Stepper = 4 bước của PRD (+ trang chủ). `steps` = các màn thuộc bước đó. */
const STEPPER: { label: string; steps: Step[] }[] = [
  { label: "Trang chủ", steps: ["home"] },
  { label: "Quét mã QR", steps: ["qr"] },
  { label: "Chọn số tiền", steps: ["amount"] },
  { label: "Xác nhận & xác thực", steps: ["warning", "duplicate", "review"] },
  { label: "Hoàn thành chuyển khoản", steps: ["processing", "result"] },
];
const stepIndex = (s: Step) => STEPPER.findIndex((g) => g.steps.includes(s));

const START_BALANCE = 12_500_000;

/** Kịch bản test: chọn là reset demo, dựng sẵn dữ liệu và (nếu có `amount`) nhảy thẳng tới SCR-03. */
const SCENARIOS: {
  id: Scenario;
  label: string;
  hint: string;
  amount?: number;
  balance?: number;
  /** Giao dịch cùng số tiền vừa gửi 1 phút trước (BR-24). */
  prior?: Result;
  pinTries?: number;
}[] = [
  { id: "ok", label: "Thành công", hint: "Luồng chuẩn từ trang chủ, kết quả thành công." },
  { id: "fraud", label: "Người nhận bị cảnh báo", hint: "Banner + màn cảnh báo lừa đảo đếm ngược 5 giây (BR-23).", amount: 2_000_000 },
  { id: "fail", label: "Thất bại", hint: "Ngân hàng nhận bảo trì; có nút Thử lại (BR-38).", amount: 500_000 },
  { id: "unknown", label: "Chưa xác định", hint: "Kết quả chờ xác nhận; chuyển lại cùng số tiền sẽ bị chặn mềm.", amount: 500_000 },
  { id: "noBalance", label: "Không đủ số dư", hint: "Số tiền vượt số dư, báo lỗi ngay (BR-17).", amount: 15_000_000 },
  { id: "face", label: "Cần khuôn mặt", hint: "Trên 10 triệu nên xác thực khuôn mặt (BR-25).", amount: 15_000_000, balance: 50_000_000 },
  { id: "duplicate", label: "Trùng giao dịch", hint: "Vừa có giao dịch cùng số tiền đang chờ xác nhận (BR-24).", amount: 200_000, prior: "unknown" },
  { id: "pinLock", label: "PIN sắp khoá", hint: "Đã sai PIN 4 lần; nhập 000000 để khoá (BR-28).", amount: 300_000, pinTries: 4 },
];

const NAV_ITEMS = [
  { value: "home", label: "Trang chủ", icon: <House /> },
  { value: "transfer", label: "Chuyển tiền", icon: <ArrowLeftRight /> },
  { value: "qr", label: "Quét QR", icon: <QrCode />, featured: true },
  { value: "history", label: "Lịch sử", icon: <History /> },
  { value: "account", label: "Tài khoản", icon: <UserRound /> },
];

// ponytail: quét QR là mô phỏng, luôn trả về QR tĩnh của người nhận này. Làm thật: getUserMedia + BarcodeDetector
// (Chromium) hoặc thư viện giải mã QR, parse VietQR, gọi RecipientInquiry. Chưa có: QR động, URL, QR hỏng (BR-05).
const RECIPIENT = { name: "TRAN BICH THAO", bank: "VIB - Ngân hàng Quốc tế", account: "036611373" };
const SOURCE_ACCOUNT = "0491000169823";
const MIN_AMOUNT = 1_000; // BR-11
const FACE_PER_TX = 10_000_000; // BR-25
const FACE_PER_DAY = 20_000_000;
const DUPLICATE_MS = 5 * 60_000; // BR-24
const PIN_LENGTH = 6;
const PIN_TRIES = 5; // BR-28
const WARNING_WAIT = 5; // BR-23, giây
const WRONG_PIN = "000000";
// ponytail: hạn mức (BR-16), đổi tài khoản nguồn (BR-14), lưu người nhận (BR-37), timer 3 phút (BR-29) chưa mô phỏng.

// Thu nhỏ khung 402×874 cho vừa chiều cao màn (giữ tỉ lệ iPhone 17).
// ponytail: 13rem (208px) = header sticky + lề trang + lề stage, đo tay; đổi header thì sửa số này.
const PHONE_HEIGHT = 874;
const CHROME_HEIGHT = 208;
const subscribeResize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
/** Dùng chung với AuthFlow. */
export function usePhoneScale() {
  const vh = useSyncExternalStore(subscribeResize, () => window.innerHeight, () => PHONE_HEIGHT + CHROME_HEIGHT);
  return Math.min(1, Math.max(0.5, (vh - CHROME_HEIGHT) / PHONE_HEIGHT));
}

const minuteAgo = () => Date.now() - 60_000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const vnd = (n: number) => `${n.toLocaleString("vi-VN")} ₫`;
/** Che giữa số tài khoản: 036611373 → 036•••373 */
const mask = (acc: string) => `${acc.slice(0, 3)}•••${acc.slice(-3)}`;
const clock = (t: number) => new Date(t).toLocaleTimeString("vi-VN");

export function TransferFlow() {
  const [{ step, back }, setNav] = useState<{ step: Step; back: boolean }>({ step: "home", back: false });
  /** Bàn phím ảo đang mở cho ô nào (null = đóng). */
  const [kb, setKb] = useState<KeyboardTarget | null>(null);
  /** Đổi màn; lùi về bước trước thì trượt ngược (như pop trên iOS). */
  const setStep = (next: Step) => {
    // Màn nhập số tiền tự focus ô số tiền → bàn phím bật sẵn như app thật
    setKb(next === "amount" ? "amount" : null);
    setNav((n) => ({ step: next, back: stepIndex(next) < stepIndex(n.step) }));
  };
  const [phoneEl, setPhoneEl] = useState<HTMLDivElement | null>(null);
  const drag = useRef<{ el: HTMLElement; y: number; top: number; moved: boolean } | null>(null);
  const [scenario, setScenario] = useState<Scenario>("ok");
  const [balance, setBalance] = useState(START_BALANCE);
  const [history, setHistory] = useState<TransactionItemProps[]>([
    { date: "1/12/2026", name: "Tran Bich Thao", reference: "6633MCOBQ2FLNUAQ.DO TRA MY chuyen tien", amount: -200_000 },
    { date: "1/12/2026", name: "BCH Cong Doan Congty", reference: "6633MCOBQ2FLNUAQ.Thuong le", amount: 500_000 },
  ]);
  /** Giao dịch đã gửi trong phiên demo: để xét trùng (BR-24) và tổng trong ngày (BR-25). */
  const [sent, setSent] = useState<Sent[]>([]);
  const [duplicate, setDuplicate] = useState<Sent>();

  const [digits, setDigits] = useState("");
  const [note, setNote] = useState("DO TRA MY chuyen tien"); // BR-13
  const [minError, setMinError] = useState(false);
  /** Bấm "Sửa" thì về SCR-03; quay lại từ SCR-03 thì về màn đã mở nó (BR-20). */
  const [amountFrom, setAmountFrom] = useState<"qr" | "result">("qr");

  /** Số tiền lúc khách đã "Tiếp tục" qua màn cảnh báo; Sửa mà không tăng tiền thì không hiện lại (BR-23). */
  const [warnedAmount, setWarnedAmount] = useState<number | null>(null);
  const [warnLeft, setWarnLeft] = useState(0);
  const [warnAck, setWarnAck] = useState(false);

  const [authOpen, setAuthOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string>();
  const [pinTries, setPinTries] = useState(0);
  const [verifying, setVerifying] = useState(false);

  const [result, setResult] = useState<{ kind: Result; at: number; id: string }>();
  const [torch, setTorch] = useState(false);
  const [scanning, setScanning] = useState<"read" | "inquiry" | null>(null);

  const phoneScale = usePhoneScale();
  const amount = Number(digits || 0);
  const currentIndex = stepIndex(step);
  const fraud = scenario === "fraud";

  // BR-17: số dư kiểm tra tức thì; số tiền tối thiểu chỉ báo khi bấm Xác nhận.
  const balanceError = amount > balance ? `Số dư khả dụng không đủ. Số dư hiện tại: ${vnd(balance)}` : undefined;
  const amountError = balanceError ?? (minError ? `Số tiền tối thiểu là ${vnd(MIN_AMOUNT)}` : undefined);
  // BR-19: gõ 1–3 chữ số → gợi ý x × 1.000 / 10.000 / 100.000, chỉ giữ số hợp lệ.
  const suggestions =
    digits.length >= 1 && digits.length <= 3
      ? [1_000, 10_000, 100_000].map((m) => amount * m).filter((v) => v >= MIN_AMOUNT && v <= balance)
      : [];

  const sentToday = sent.filter((s) => s.result !== "fail").reduce((sum, s) => sum + s.amount, 0);
  // BR-25: lý do cần khuôn mặt (MSG-38). ponytail: chưa mô phỏng "thiết bị mới".
  const faceReason =
    amount > FACE_PER_TX
      ? "Giao dịch trên 10 triệu đồng"
      : sentToday + amount > FACE_PER_DAY
        ? "Tổng chuyển hôm nay sẽ vượt 20 triệu đồng"
        : undefined;

  const goHome = () => {
    setDigits("");
    setMinError(false);
    setWarnedAmount(null);
    setStep("home");
  };

  const openQr = () => {
    setAmountFrom("qr");
    setStep("qr");
  };

  const scan = async () => {
    if (scanning) return;
    setScanning("read");
    await wait(600);
    setScanning("inquiry"); // SCR-02 #9: "Đang kiểm tra người nhận…"
    await wait(900);
    setScanning(null);
    setTorch(false);
    setDigits("");
    setWarnedAmount(null);
    setStep("amount");
  };

  /** Sau Xác nhận ở SCR-03: cảnh báo lừa đảo → chặn mềm trùng → SCR-04 (BR-23, BR-24). */
  const toReview = (skipWarning = false) => {
    if (!skipWarning && fraud && (warnedAmount === null || amount > warnedAmount)) {
      setWarnLeft(WARNING_WAIT);
      setWarnAck(false);
      return setStep("warning");
    }
    // Xét trùng lúc bấm (như TransferPrepare trả duplicate_hint), không xét trong render.
    const now = Date.now();
    const dup = sent.find((s) => s.amount === amount && now - s.at < DUPLICATE_MS && s.result !== "fail");
    setDuplicate(dup);
    setStep(dup?.result === "unknown" ? "duplicate" : "review");
  };

  const submitAmount = (e: FormEvent) => {
    e.preventDefault();
    if (!amount || balanceError) return;
    if (amount < MIN_AMOUNT) return setMinError(true);
    toReview();
  };

  // Đếm ngược màn cảnh báo: "Tiếp tục" bật sau 5 giây (BR-23)
  useEffect(() => {
    if (step !== "warning") return;
    const id = setInterval(() => setWarnLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [step]);

  const openAuth = () => {
    setPin("");
    setPinError(undefined);
    setAuthOpen(true);
    setKb(faceReason ? null : "pin");
  };

  const closeAuth = () => {
    setAuthOpen(false);
    setKb(null);
  };

  const pressKey = (k: NumPadKey) => {
    setPinError(undefined);
    setPin((p) => (k === "backspace" ? p.slice(0, -1) : (p + k).slice(0, PIN_LENGTH)));
  };

  /** Một phím trên bàn phím ảo → cập nhật đúng ô đang nhập. */
  const typeKey = (k: string) => {
    if (kb === "pin") return pressKey(k as NumPadKey);
    if (k === "done") return setKb(null);
    const del = k === "backspace";
    if (kb === "amount") {
      setMinError(false);
      setDigits((d) => (del ? d.slice(0, -1) : (d + k).replace(/^0+/, "").slice(0, 9))); // BR-11: tối đa 9 chữ số
    }
    if (kb === "note") setNote((n) => (del ? n.slice(0, -1) : (n + k).slice(0, 100)));
  };

  /** Gửi lệnh → SCR-06 đang xử lý → kết quả theo kịch bản (BR-30–BR-34). */
  const submitTransfer = async () => {
    closeAuth();
    setStep("processing");
    await wait(1800);
    const kind: Result = scenario === "fail" ? "fail" : scenario === "unknown" ? "unknown" : "ok";
    const at = Date.now();
    const id = `FT${at}`;
    setResult({ kind, at, id });
    setSent((s) => [...s, { amount, at, result: kind }]);
    if (kind !== "fail") {
      setBalance((b) => b - amount);
      setHistory((h) => [
        {
          date: new Date(at).toLocaleDateString("vi-VN"),
          name: RECIPIENT.name,
          reference: `${id}.${note}${kind === "unknown" ? " (đang xác nhận)" : ""}`,
          amount: -amount,
        },
        ...h,
      ]);
    }
    setStep("result");
  };

  const verifyPin = async () => {
    if (pin.length < PIN_LENGTH) return setPinError(`Nhập đủ ${PIN_LENGTH} số.`);
    setVerifying(true);
    await wait(800);
    setVerifying(false);
    if (pin !== WRONG_PIN) {
      setPinTries(0); // BR-28: đếm sai liên tiếp
      return submitTransfer();
    }
    const tries = pinTries + 1;
    setPinTries(tries);
    setPin("");
    setPinError(
      tries >= PIN_TRIES
        ? "Smart OTP đã bị khoá do nhập sai 5 lần." // MSG-25
        : `Mã PIN chưa đúng. Bạn còn ${PIN_TRIES - tries} lần thử`, // MSG-24
    );
  };

  // ponytail: khuôn mặt luôn đạt; chưa mô phỏng camera, thất bại 3 lần, chưa đăng ký (BR-26, BR-28).
  const verifyFace = async () => {
    setVerifying(true);
    await wait(1500);
    setVerifying(false);
    submitTransfer();
  };

  const pinLocked = pinTries >= PIN_TRIES;

  // ponytail: bấm kịch bản khi đang xử lý/xác thực (có await) thì kết quả cũ vẫn có thể ghi đè; demo chấp nhận.
  const selectScenario = (s: (typeof SCENARIOS)[number]) => {
    setScenario(s.id);
    setBalance(s.balance ?? START_BALANCE);
    setSent(s.prior && s.amount ? [{ amount: s.amount, at: minuteAgo(), result: s.prior }] : []);
    setPinTries(s.pinTries ?? 0);
    setResult(undefined);
    setDuplicate(undefined);
    setWarnedAmount(null);
    setMinError(false);
    setAuthOpen(false);
    setScanning(null);
    setAmountFrom("qr");
    setDigits(s.amount ? String(s.amount) : "");
    setStep(s.amount ? "amount" : "home");
  };
  const activeScenario = SCENARIOS.find((s) => s.id === scenario);

  /* Kéo chuột để cuộn như vuốt trên điện thoại; kéo xong thì không tính là bấm. */
  const dragHandlers = {
    onPointerDown: (e: PointerEvent) => {
      // Chạm vào vùng trống thì hạ bàn phím (trừ khi đang nhập PIN trong modal)
      if (kb && kb !== "pin" && !(e.target as HTMLElement).closest("input, button, label")) setKb(null);
      const el = (e.target as HTMLElement).closest<HTMLElement>(`.${styles.content}`);
      drag.current = e.pointerType === "mouse" && el ? { el, y: e.clientY, top: el.scrollTop, moved: false } : null;
    },
    onPointerMove: (e: PointerEvent) => {
      const d = drag.current;
      if (!d || !(e.buttons & 1)) return;
      const dy = (e.clientY - d.y) / phoneScale;
      if (Math.abs(dy) > 4) d.moved = true;
      if (d.moved) d.el.scrollTop = d.top - dy;
    },
    onClickCapture: (e: MouseEvent) => {
      if (drag.current?.moved) {
        e.preventDefault();
        e.stopPropagation();
      }
      drag.current = null;
    },
  };

  // BR-36: chỉ chia sẻ khi thành công; ponytail: chia sẻ text, chưa tạo ảnh PNG biên lai.
  const share = () =>
    navigator
      .share?.({ title: "Chuyển tiền thành công", text: `${vnd(amount)} tới ${RECIPIENT.name} · Mã GD ${result?.id}` })
      .catch(() => {});

  const recipientCard = (account: string) => (
    <Card variant="subtle" className={styles.tightCard}>
      <span className={styles.caption}>Người nhận</span>
      <div className={styles.recipient}>
        <strong className={styles.recipientName}>{RECIPIENT.name}</strong>
        <span className={styles.caption}>{RECIPIENT.bank}</span>
        <span className={styles.caption}>{account}</span>
      </div>
    </Card>
  );

  const RESULT_VIEW = {
    ok: { icon: <Check />, cls: styles.resultOk, title: "Chuyển tiền thành công" }, // MSG-29
    fail: { icon: <X />, cls: styles.resultFail, title: "Giao dịch không thành công" },
    unknown: { icon: <Clock />, cls: styles.resultPending, title: "Đang chờ ngân hàng xác nhận" },
  };

  return (
    <div className={flowStyles.root}>
      <aside className={flowStyles.intro}>
        <Badge variant="brand">Feature Flow</Badge>
        <h2 className={flowStyles.introTitle}>Chuyển khoản QR</h2>

        <ol className={flowStyles.stepper}>
          {STEPPER.map((s, i) => (
            <li
              key={s.label}
              className={cn(
                flowStyles.step,
                i < currentIndex && flowStyles.stepDone,
                i === currentIndex && flowStyles.stepActive,
              )}
            >
              <span className={flowStyles.stepIndex}>{i < currentIndex ? "✓" : i + 1}</span>
              {s.label}
            </li>
          ))}
        </ol>

        <div className={styles.scenarios} role="group" aria-label="Kịch bản demo">
          <span className={styles.caption}>Kịch bản</span>
          {SCENARIOS.map((s) => (
            <Button
              key={s.id}
              size="sm"
              variant={scenario === s.id ? "primary" : "secondary"}
              aria-pressed={scenario === s.id}
              onClick={() => selectScenario(s)}
            >
              {s.label}
            </Button>
          ))}
          <p className={styles.caption} aria-live="polite">
            {activeScenario?.hint}
          </p>
        </div>
      </aside>

      <div className={styles.stage}>
        <div ref={setPhoneEl} className={styles.phone} style={{ zoom: phoneScale }} {...dragHandlers}>
          <div className={cn(styles.statusBar, step === "qr" && styles.statusOnDark)} aria-hidden="true">
            <span>9:41</span>
            <span className={styles.statusIcons}>
              <Signal />
              <Wifi />
              <BatteryFull />
            </span>
          </div>
          <div key={step} className={cn(styles.view, back ? styles.slideBack : styles.slideForward)}>
            {/* SCR-01 Trang chủ */}
            {step === "home" && (
              <>
                <div className={styles.hero}>
                  <div className={styles.greeting}>
                    <span className={styles.avatar} aria-hidden="true">
                      TM
                    </span>
                    <div>
                      <p className={styles.caption}>Chào buổi sáng,</p>
                      <p className={styles.userName}>Đỗ Trà My</p>
                    </div>
                    <Bell className={styles.heroIcon} aria-hidden="true" />
                  </div>
                  <AccountCard accountNumber={SOURCE_ACCOUNT} balance={balance} />
                </div>
                <section className={styles.content}>
                  <h3 className={styles.sectionTitle}>Giao dịch gần đây</h3>
                  <ul className={styles.list}>
                    {history.map((t) => (
                      <li key={t.reference}>
                        <TransactionItem {...t} />
                      </li>
                    ))}
                  </ul>
                </section>
                <BottomNav
                  className={styles.bottom}
                  items={NAV_ITEMS}
                  value="home"
                  onValueChange={(v) => v === "qr" && openQr()}
                />
              </>
            )}

            {/* SCR-02 Quét QR */}
            {step === "qr" && (
              <div className={cn(styles.screen, styles.qrScreen)}>
                <TopBar className={styles.qrTopBar} title="Quét mã QR" onBack={goHome} />
                <button
                  type="button"
                  className={styles.qrTool}
                  aria-pressed={torch}
                  onClick={() => setTorch((t) => !t)}
                >
                  {torch ? <FlashlightOff aria-hidden="true" /> : <Flashlight aria-hidden="true" />}
                  {torch ? "Tắt đèn" : "Bật đèn"}
                </button>
                <button
                  type="button"
                  className={cn(styles.qrFrame, scanning && styles.qrScanning)}
                  onClick={scan}
                  aria-label="Quét mã QR (mô phỏng)"
                  aria-busy={Boolean(scanning) || undefined}
                >
                  <QrCode aria-hidden="true" />
                </button>
                <p className={styles.qrHint} aria-live="polite">
                  {scanning === "inquiry"
                    ? "Đang kiểm tra người nhận…"
                    : scanning
                      ? "Đã quét. Đang đọc mã…"
                      : "Đưa mã QR vào khung để quét"}
                </p>
                <div className={styles.qrActions}>
                  <label className={styles.qrTool}>
                    <ImagePlus aria-hidden="true" />
                    Chọn ảnh QR
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/heic"
                      className={styles.srOnly}
                      onChange={(e) => e.target.files?.length && scan()}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* SCR-03 Chọn số tiền */}
            {step === "amount" && (
              <form className={styles.screen} onSubmit={submitAmount} noValidate>
                <TopBar title="Chọn số tiền" onBack={() => setStep(amountFrom)} />
                <div className={styles.content}>
                  {recipientCard(mask(RECIPIENT.account))}
                  {fraud && (
                    <p role="alert" className={cn(styles.banner, styles.bannerDanger)}>
                      <TriangleAlert aria-hidden="true" />
                      Tài khoản nhận đã bị báo cáo có dấu hiệu lừa đảo. Hãy kiểm tra kỹ trước khi chuyển
                    </p>
                  )}
                  <FormField
                    label="Số tiền"
                    size="lg"
                    inputMode="none"
                    onFocus={() => setKb("amount")}
                    placeholder="Nhập số tiền"
                    value={digits ? amount.toLocaleString("vi-VN") : ""}
                    onChange={(e) => {
                      setDigits(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9));
                      setMinError(false);
                    }}
                    error={amountError}
                    hint={amount ? readVnd(amount) : `Tối thiểu ${vnd(MIN_AMOUNT)}`}
                    rightSlot="₫"
                    autoFocus
                  />
                  {suggestions.length > 0 && (
                    <div className={styles.suggestions} aria-label="Gợi ý số tiền">
                      {suggestions.map((v) => (
                        <Button
                          key={v}
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setDigits(String(v));
                            setMinError(false);
                          }}
                        >
                          {v.toLocaleString("vi-VN")}
                        </Button>
                      ))}
                    </div>
                  )}
                  <FormField
                    label="Nội dung"
                    size="lg"
                    inputMode="none"
                    onFocus={() => setKb("note")}
                    value={note}
                    maxLength={100}
                    onChange={(e) => setNote(e.target.value)}
                    hint={`${note.length}/100 · Nội dung sẽ được gửi không dấu`}
                  />
                  <Card variant="subtle">
                    <DetailRow label="Tài khoản nguồn" value={SOURCE_ACCOUNT} />
                    <DetailRow label="Phí" value="Miễn phí" />
                  </Card>
                </div>
                <div className={styles.footer}>
                  <Button type="submit" size="lg" fullWidth disabled={!amount || Boolean(balanceError)}>
                    Xác nhận
                  </Button>
                </div>
              </form>
            )}

            {/* SCR-04 #9 Màn cảnh báo lừa đảo (BR-23, MSG-19, MSG-20) */}
            {step === "warning" && (
              <div className={styles.screen}>
                <div className={cn(styles.content, styles.centered)}>
                  <span className={cn(styles.resultIcon, styles.resultPending)}>
                    <TriangleAlert aria-hidden="true" />
                  </span>
                  <h3 className={styles.sectionTitle}>Cảnh báo lừa đảo</h3>
                  <p>
                    Tài khoản này đã bị báo cáo có dấu hiệu lừa đảo. Ngân hàng, công an, cơ quan nhà nước{" "}
                    <strong>không bao giờ</strong> yêu cầu bạn chuyển tiền qua điện thoại.
                  </p>
                  <p className={cn(styles.banner, styles.bannerWarning)}>
                    Bạn có đang được ai đó hướng dẫn chuyển tiền qua điện thoại không? Nếu có, hãy dừng lại và gọi tổng
                    đài 1900 0000
                  </p>
                  <label className={styles.check}>
                    <input type="checkbox" checked={warnAck} onChange={(e) => setWarnAck(e.target.checked)} />
                    Tôi hiểu rủi ro và tự chịu trách nhiệm
                  </label>
                </div>
                <div className={cn(styles.footer, styles.footerStack)}>
                  <Button size="lg" fullWidth onClick={goHome} autoFocus>
                    Dừng giao dịch
                  </Button>
                  <Button
                    size="lg"
                    variant="ghost"
                    fullWidth
                    disabled={warnLeft > 0 || !warnAck}
                    onClick={() => {
                      setWarnedAmount(amount);
                      toReview(true);
                    }}
                  >
                    {warnLeft > 0 ? `Tiếp tục (${warnLeft})` : "Tiếp tục"}
                  </Button>
                </div>
              </div>
            )}

            {/* Màn chặn mềm: trùng với giao dịch chưa xác định (BR-24, MSG-36) */}
            {step === "duplicate" && duplicate && (
              <div className={styles.screen}>
                <div className={cn(styles.content, styles.centered)}>
                  <span className={cn(styles.resultIcon, styles.resultPending)}>
                    <Clock aria-hidden="true" />
                  </span>
                  <h3 className={styles.sectionTitle}>Vui lòng không chuyển lại</h3>
                  <p>
                    Bạn có giao dịch {vnd(duplicate.amount)} tới {RECIPIENT.name} lúc {clock(duplicate.at)}{" "}
                    <strong>đang chờ ngân hàng xác nhận</strong>. Nếu chuyển lại, bạn có thể bị trừ tiền hai lần.
                  </p>
                </div>
                <div className={cn(styles.footer, styles.footerStack)}>
                  <Button size="lg" fullWidth onClick={goHome} autoFocus>
                    Huỷ
                  </Button>
                  <Button size="lg" variant="ghost" fullWidth onClick={() => setStep("review")}>
                    Vẫn chuyển
                  </Button>
                </div>
              </div>
            )}

            {/* SCR-04 Xem lại giao dịch (BR-21) */}
            {step === "review" && (
              <div className={styles.screen}>
                <TopBar title="Xem lại giao dịch" onBack={() => setStep("amount")} />
                <div className={styles.content}>
                  {duplicate?.result === "ok" && (
                    <div role="alert" className={cn(styles.banner, styles.bannerWarning)}>
                      <TriangleAlert aria-hidden="true" />
                      <span>
                        Bạn vừa chuyển thành công {vnd(duplicate.amount)} cho {RECIPIENT.name} lúc{" "}
                        {clock(duplicate.at)}. Bấm Chuyển tiền nếu muốn chuyển thêm lần nữa.
                      </span>
                      <Button size="sm" variant="secondary" onClick={goHome}>
                        Huỷ
                      </Button>
                    </div>
                  )}
                  {fraud && warnedAmount !== null && (
                    <p className={cn(styles.banner, styles.bannerWarning)}>
                      <TriangleAlert aria-hidden="true" />
                      Tài khoản nhận đã bị báo cáo có dấu hiệu lừa đảo
                    </p>
                  )}
                  <Card variant="subtle">
                    <AmountDisplay label="Số tiền chuyển" amount={amount} currency="₫" inWords={readVnd(amount)} />
                  </Card>
                  {recipientCard(RECIPIENT.account)}
                  <Card variant="subtle">
                    <CardTitle>Thông tin giao dịch</CardTitle>
                    <DetailRow label="Nội dung" value={note || "—"} />
                    <DetailRow label="Tài khoản nguồn" value={mask(SOURCE_ACCOUNT)} />
                    <DetailRow label="Phí" value="Miễn phí" />
                    <DetailRow label="Tổng trừ" value={vnd(amount)} />
                    <DetailRow label="Xác thực bằng" value={faceReason ? "Khuôn mặt" : "Mã PIN Smart OTP"} />
                  </Card>
                  {faceReason && (
                    <p className={cn(styles.banner, styles.bannerInfo)}>
                      <ScanFace aria-hidden="true" />
                      {faceReason} nên giao dịch này cần xác thực khuôn mặt.
                    </p>
                  )}
                </div>
                <div className={cn(styles.footer, styles.footerSplit)}>
                  <Button variant="secondary" size="lg" fullWidth onClick={() => setStep("amount")}>
                    Sửa
                  </Button>
                  <Button size="lg" fullWidth onClick={openAuth} disabled={pinLocked && !faceReason}>
                    Chuyển tiền
                  </Button>
                </div>
              </div>
            )}

            {/* SCR-06 Đang xử lý (BR-31) */}
            {step === "processing" && (
              <div className={styles.screen}>
                <div className={cn(styles.content, styles.centered)} aria-live="polite">
                  <LoaderCircle className={styles.spinner} aria-hidden="true" />
                  <h3 className={styles.sectionTitle}>Đang chuyển tiền…</h3>
                  <p className={styles.caption}>
                    {vnd(amount)} tới {RECIPIENT.name}
                  </p>
                </div>
              </div>
            )}

            {/* SCR-06 Kết quả & biên lai (BR-32–BR-35) */}
            {step === "result" && result && (
              <div className={styles.screen}>
                <div className={styles.content} aria-live="polite">
                  <Card variant="subtle" className={styles.centered}>
                    <span className={cn(styles.resultIcon, RESULT_VIEW[result.kind].cls)}>
                      {RESULT_VIEW[result.kind].icon}
                    </span>
                    <AmountDisplay
                      label={RESULT_VIEW[result.kind].title}
                      amount={amount}
                      currency="₫"
                      inWords={readVnd(amount)}
                    />
                  </Card>
                  {result.kind === "fail" && (
                    <p className={cn(styles.banner, styles.bannerDanger)}>
                      Ngân hàng nhận đang bảo trì. Tiền chưa bị trừ.
                    </p>
                  )}
                  {result.kind === "unknown" && (
                    <p className={cn(styles.banner, styles.bannerWarning)}>
                      <span>
                        Giao dịch đang được ngân hàng xác nhận. <strong>Vui lòng không chuyển lại.</strong> Chúng tôi
                        sẽ báo kết quả cho bạn, chậm nhất trong 1 ngày làm việc.
                      </span>
                    </p>
                  )}
                  <Card variant="subtle">
                    <CardTitle>Biên lai</CardTitle>
                    <DetailRow label="Người nhận" value={RECIPIENT.name} />
                    <DetailRow label="Ngân hàng" value={RECIPIENT.bank} />
                    <DetailRow label="Tài khoản nhận" value={mask(RECIPIENT.account)} />
                    <DetailRow label="Nội dung" value={note || "—"} />
                    <DetailRow label="Phí" value="Miễn phí" />
                    <DetailRow label="Tài khoản nguồn" value={mask(SOURCE_ACCOUNT)} />
                    <DetailRow label="Thời gian" value={new Date(result.at).toLocaleString("vi-VN")} />
                    <DetailRow label="Mã giao dịch" value={result.id} />
                    <DetailRow label="Loại" value="Chuyển khoản QR" />
                  </Card>
                </div>
                <div className={cn(styles.footer, styles.footerSplit)}>
                  {result.kind === "ok" && (
                    <>
                      <Button variant="secondary" size="lg" fullWidth onClick={share}>
                        Chia sẻ
                      </Button>
                      <Button size="lg" fullWidth onClick={openQr}>
                        Quét tiếp
                      </Button>
                    </>
                  )}
                  {result.kind === "fail" && (
                    <Button
                      size="lg"
                      fullWidth
                      onClick={() => {
                        setAmountFrom("result"); // BR-38: Thử lại mở SCR-03 điền sẵn
                        setStep("amount");
                      }}
                    >
                      Thử lại
                    </Button>
                  )}
                  <Button variant={result.kind === "ok" ? "ghost" : "secondary"} size="lg" fullWidth onClick={goHome}>
                    Về trang chủ
                  </Button>
                </div>
              </div>
            )}
          </div>

          {authOpen && <div className={styles.scrim} />}
          {kb && (
            <div
              className={cn(styles.keyboard, kb === "pin" && styles.keyboardTop)}
              // giữ focus ở ô nhập khi bấm phím (như bàn phím thật)
              onMouseDown={(e) => e.preventDefault()}
            >
              {kb === "note" ? (
                <div className={styles.letters} role="group" aria-label="Bàn phím chữ">
                  {LETTER_ROWS.map((row) => (
                    <div key={row} className={styles.letterRow}>
                      {[...row].map((c) => (
                        <button key={c} type="button" className={styles.letterKey} onClick={() => typeKey(c)}>
                          {c}
                        </button>
                      ))}
                    </div>
                  ))}
                  <div className={styles.letterRow}>
                    <button type="button" className={styles.wideKey} onClick={() => typeKey("backspace")}>
                      Xoá
                    </button>
                    <button type="button" className={styles.spaceKey} onClick={() => typeKey(" ")}>
                      dấu cách
                    </button>
                    <button type="button" className={styles.wideKey} onClick={() => typeKey("done")}>
                      Xong
                    </button>
                  </div>
                </div>
              ) : (
                <NumPad onKeyPress={typeKey} disabled={verifying || pinLocked} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* SCR-05 Xác thực giao dịch. modal={false}: bàn phím nằm ngoài modal vẫn bấm được; lớp phủ tự vẽ bằng .scrim */}
      <Modal
        modal={false}
        open={authOpen}
        onOpenChange={(o) => {
          if (verifying) return;
          if (!o) closeAuth();
        }}
      >
        <ModalContent
          size="sm"
          container={phoneEl}
          className={styles.otpModal}
          onPointerDownOutside={(e) => e.preventDefault()}
          onFocusOutside={(e) => e.preventDefault()}
          title={faceReason ? "Xác thực khuôn mặt" : "Xác thực giao dịch"}
          description={
            faceReason
              ? "Nhìn thẳng vào camera, ở nơi đủ sáng, bỏ khẩu trang và kính râm"
              : "Quý khách vui lòng nhập mã PIN Smart OTP"
          }
          footer={
            faceReason ? (
              <Button size="lg" fullWidth loading={verifying} onClick={verifyFace}>
                Bắt đầu quét
              </Button>
            ) : pinLocked ? (
              <Button
                size="lg"
                fullWidth
                onClick={() => {
                  closeAuth();
                  goHome();
                }}
              >
                Về trang chủ
              </Button>
            ) : (
              <Button size="lg" fullWidth loading={verifying} onClick={verifyPin}>
                Xác nhận
              </Button>
            )
          }
        >
          <div className={styles.otpBody}>
            {faceReason ? (
              <span className={cn(styles.faceCircle, verifying && styles.faceScanning)}>
                <ScanFace aria-hidden="true" />
              </span>
            ) : (
              <OtpInput
                aria-label="Mã PIN Smart OTP"
                length={PIN_LENGTH}
                value={pin}
                onValueChange={(v) => {
                  setPin(v);
                  setPinError(undefined);
                }}
                invalid={Boolean(pinError)}
                disabled={verifying || pinLocked}
                inputMode="none"
                onFocus={() => setKb("pin")}
                autoFocus
              />
            )}
            {pinError && (
              <p role="alert" className={styles.error}>
                {pinError}
              </p>
            )}
          </div>
        </ModalContent>
      </Modal>
    </div>
  );
}
