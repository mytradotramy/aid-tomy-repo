"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  History,
  House,
  Mail,
  Plus,
  QrCode,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/Modal";
import { FormField } from "@/components/patterns/FormField";
import { DetailRow } from "@/components/ui/DetailRow";
import { AmountDisplay } from "@/components/ui/AmountDisplay";
import { TransactionItem } from "@/components/ui/TransactionItem";
import { OtpInput } from "@/components/ui/OtpInput";
import { NumPad, type NumPadKey } from "@/components/ui/NumPad";
import { TopBar } from "@/components/patterns/TopBar";
import { BottomNav } from "@/components/patterns/BottomNav";
import { AccountCard } from "@/components/patterns/AccountCard";
import styles from "./ComponentGallery.module.css";

/* ---------- Khung trình bày ---------- */
function Section({
  title,
  source,
  description,
  children,
}: {
  title: string;
  source: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <header className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>{title}</h2>
          <p className={styles.sectionDescription}>{description}</p>
        </div>
        <code className={styles.source}>{source}</code>
      </header>
      <div className={styles.panel}>{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      <div className={styles.rowItems}>{children}</div>
    </div>
  );
}

function Demo({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className={styles.demo}>
      {children}
      <span className={styles.caption}>{caption}</span>
    </div>
  );
}

const VARIANTS = ["primary", "secondary", "ghost", "destructive"] as const;
const SIZES = ["sm", "md", "lg"] as const;

const NAV_ITEMS = [
  { value: "home", label: "Trang chủ", icon: <House /> },
  { value: "transfer", label: "Chuyển tiền", icon: <ArrowLeftRight /> },
  { value: "qr", label: "Quét QR", icon: <QrCode />, featured: true },
  { value: "history", label: "Lịch sử", icon: <History /> },
  { value: "account", label: "Tài khoản", icon: <UserRound /> },
];

export function ComponentGallery() {
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("home");
  const [pin, setPin] = useState("");

  const pressKey = (k: NumPadKey) =>
    setPin((p) => (k === "backspace" ? p.slice(0, -1) : (p + k).slice(0, 6)));

  const fakeLoad = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <div className={styles.root}>
      {/* ============ BUTTON ============ */}
      <Section
        title="Button"
        source="ui/Button"
        description="4 variant × 3 size, hỗ trợ icon, loading, disabled, fullWidth."
      >
        <Row label="Variant">
          {VARIANTS.map((v) => (
            <Demo key={v} caption={v}>
              <Button variant={v}>Button</Button>
            </Demo>
          ))}
        </Row>
        <Row label="Size">
          {SIZES.map((s) => (
            <Demo key={s} caption={s}>
              <Button size={s}>Button {s.toUpperCase()}</Button>
            </Demo>
          ))}
        </Row>
        <Row label="State">
          <Demo caption="default">
            <Button>Default</Button>
          </Demo>
          <Demo caption="hover (mô phỏng)">
            <Button data-hover="">Hover</Button>
          </Demo>
          <Demo caption="disabled">
            <Button disabled>Disabled</Button>
          </Demo>
          <Demo caption="loading">
            <Button loading>Đang lưu</Button>
          </Demo>
          <Demo caption="click thử">
            <Button variant="secondary" loading={loading} onClick={fakeLoad}>
              Bấm để loading
            </Button>
          </Demo>
        </Row>
        <Row label="Icon">
          <Demo caption="leftIcon">
            <Button leftIcon={<Plus />}>Thêm mới</Button>
          </Demo>
          <Demo caption="rightIcon">
            <Button variant="secondary" rightIcon={<ArrowRight />}>
              Tiếp tục
            </Button>
          </Demo>
          <Demo caption="destructive + icon">
            <Button variant="destructive" leftIcon={<Trash2 />}>
              Xoá
            </Button>
          </Demo>
        </Row>
        <Row label="Full width">
          <div className={styles.fullWidthDemo}>
            <Button fullWidth>Full width</Button>
          </div>
        </Row>
      </Section>

      {/* ============ INPUT ============ */}
      <Section
        title="Input"
        source="ui/Input"
        description="3 size, hỗ trợ icon trái, slot phải, trạng thái invalid và disabled."
      >
        <Row label="Size">
          {SIZES.map((s) => (
            <Demo key={s} caption={s}>
              <Input size={s} placeholder={`Input ${s}`} />
            </Demo>
          ))}
        </Row>
        <Row label="State">
          <Demo caption="default">
            <Input placeholder="Nhập nội dung" />
          </Demo>
          <Demo caption="error">
            <Input invalid defaultValue="sai@định dạng" />
          </Demo>
          <Demo caption="disabled">
            <Input disabled placeholder="Không thể nhập" />
          </Demo>
        </Row>
        <Row label="Addon">
          <Demo caption="leftIcon">
            <Input leftIcon={<Search />} placeholder="Tìm kiếm..." />
          </Demo>
          <Demo caption="rightSlot">
            <Input leftIcon={<Mail />} placeholder="email" rightSlot={<span>@vng.vn</span>} />
          </Demo>
        </Row>
      </Section>

      {/* ============ BADGE ============ */}
      <Section
        title="Badge"
        source="ui/Badge"
        description="6 variant ngữ nghĩa × 2 size, tuỳ chọn chấm trạng thái."
      >
        <Row label="Variant">
          {(["neutral", "brand", "success", "warning", "danger", "info"] as const).map((v) => (
            <Demo key={v} caption={v}>
              <Badge variant={v}>{v}</Badge>
            </Demo>
          ))}
        </Row>
        <Row label="Size / dot">
          <Demo caption="sm">
            <Badge size="sm" variant="brand">
              Mới
            </Badge>
          </Demo>
          <Demo caption="md">
            <Badge size="md" variant="brand">
              Mới
            </Badge>
          </Demo>
          <Demo caption="dot">
            <Badge dot variant="success">
              Hoạt động
            </Badge>
          </Demo>
          <Demo caption="dot">
            <Badge dot variant="danger">
              Lỗi
            </Badge>
          </Demo>
        </Row>
      </Section>

      {/* ============ CARD ============ */}
      <Section
        title="Card"
        source="ui/Card"
        description="3 variant, 4 mức padding, tuỳ chọn interactive; ghép bằng Header/Title/Description/Body/Footer."
      >
        <div className={styles.cardGrid}>
          {(["elevated", "outlined", "subtle"] as const).map((v) => (
            <Card key={v} variant={v}>
              <CardHeader>
                <CardTitle>Card {v}</CardTitle>
                <CardDescription>variant=&quot;{v}&quot;</CardDescription>
              </CardHeader>
              <CardBody>
                <p className={styles.cardText}>Nội dung thẻ dùng token semantic cho nền và viền.</p>
              </CardBody>
              <CardFooter>
                <Button size="sm" variant="ghost">
                  Huỷ
                </Button>
                <Button size="sm">Lưu</Button>
              </CardFooter>
            </Card>
          ))}
          <Card interactive padding="lg">
            <CardHeader>
              <CardTitle>Interactive</CardTitle>
              <CardDescription>Di chuột để thấy hiệu ứng nâng.</CardDescription>
            </CardHeader>
            <div>
              <Badge variant="info">padding=&quot;lg&quot;</Badge>
            </div>
          </Card>
        </div>
      </Section>

      {/* ============ MODAL ============ */}
      <Section
        title="Modal"
        source="ui/Modal"
        description="Lõi @radix-ui/react-dialog (focus trap, Esc, aria), CSS tự viết 100%. 3 size."
      >
        <Row label="Size">
          {SIZES.map((s) => (
            <Modal key={s}>
              <ModalTrigger asChild>
                <Button variant="secondary">Mở modal {s}</Button>
              </ModalTrigger>
              <ModalContent
                size={s}
                title={`Modal size ${s}`}
                description="Nhấn Esc, click nền mờ hoặc nút X để đóng."
                footer={
                  <ModalClose asChild>
                    <Button>Đã hiểu</Button>
                  </ModalClose>
                }
              >
                Modal kế thừa toàn bộ token: nền <code>--color-surface-raised</code>, bo góc{" "}
                <code>--radius-modal</code>, đổ bóng <code>--elevation-modal</code>.
              </ModalContent>
            </Modal>
          ))}
        </Row>
        <Row label="Confirm">
          <Modal>
            <ModalTrigger asChild>
              <Button variant="destructive" leftIcon={<Trash2 />}>
                Xoá dự án
              </Button>
            </ModalTrigger>
            <ModalContent
              size="sm"
              title="Xoá dự án?"
              description="Hành động này không thể hoàn tác."
              footer={
                <>
                  <ModalClose asChild>
                    <Button variant="ghost">Huỷ</Button>
                  </ModalClose>
                  <ModalClose asChild>
                    <Button variant="destructive">Xoá vĩnh viễn</Button>
                  </ModalClose>
                </>
              }
            />
          </Modal>
        </Row>
      </Section>

      {/* ============ FORMFIELD (pattern) ============ */}
      <Section
        title="FormField"
        source="patterns/FormField"
        description="Pattern ghép Label + Input + Hint/Error, tự nối id và aria-describedby."
      >
        <div className={styles.formGrid}>
          <FormField label="Họ và tên" placeholder="Nguyễn Văn A" hint="Tên hiển thị công khai." />
          <FormField label="Email" required leftIcon={<Mail />} placeholder="ban@congty.vn" />
          <FormField
            label="Mật khẩu"
            type="password"
            defaultValue="123"
            error="Mật khẩu tối thiểu 8 ký tự."
          />
          <FormField label="Mã nhân viên" disabled defaultValue="NV-0042" hint="Không thể chỉnh sửa." />
        </div>
      </Section>

      {/* ============ TOPBAR (pattern) ============ */}
      <Section
        title="TopBar"
        source="patterns/TopBar"
        description="Thanh tiêu đề màn con: nút quay lại (khi có onBack), tiêu đề, hành động phải."
      >
        <div className={styles.mobileFrame}>
          <TopBar title="Chọn số tiền" onBack={() => {}} />
          <TopBar
            title="Xem lại giao dịch"
            onBack={() => {}}
            actions={<Badge variant="brand">Mới</Badge>}
          />
          <TopBar title="Không có nút quay lại" />
        </div>
      </Section>

      {/* ============ ACCOUNT CARD (pattern) ============ */}
      <Section
        title="AccountCard"
        source="patterns/AccountCard"
        description="Thẻ kính mờ trên màn chính: copy số tài khoản, ẩn/hiện số dư."
      >
        <Row label="State">
          <Demo caption="ẩn số dư (mặc định)">
            <div className={styles.glassBackdrop}>
              <AccountCard accountNumber="0491000169823" balance={12500000} />
            </div>
          </Demo>
          <Demo caption="hiện số dư">
            <div className={styles.glassBackdrop}>
              <AccountCard accountNumber="0491000169823" balance={12500000} defaultHidden={false} />
            </div>
          </Demo>
        </Row>
      </Section>

      {/* ============ AMOUNT + DETAIL ROW ============ */}
      <Section
        title="AmountDisplay · DetailRow"
        source="ui/AmountDisplay · ui/DetailRow"
        description="Số tiền lớn kèm đơn vị và chữ; dòng nhãn – giá trị dạng inline hoặc stacked. Ghép trong Card subtle."
      >
        <div className={styles.mobileFrame}>
          <Card variant="subtle">
            <span className={styles.successIcon}>
              <Check aria-hidden="true" />
            </span>
            <AmountDisplay label="Chuyển tiền thành công" amount={500000} inWords="Năm trăm nghìn đồng" />
          </Card>
          <Card variant="subtle">
            <DetailRow layout="stacked" label="Người nhận" value="TRAN BICH THAO" />
            <DetailRow layout="stacked" label="Ngân hàng nhận" value="VIB - Ngân hàng Quốc tế" />
          </Card>
          <Card variant="subtle">
            <CardTitle>Thông tin giao dịch</CardTitle>
            <DetailRow label="Nội dung" value="DO TRA MY chuyen tien" />
            <DetailRow label="Tài khoản nguồn" value="0491000169823" />
            <DetailRow label="Phí chuyển tiền" value="Miễn phí" />
          </Card>
        </div>
      </Section>

      {/* ============ TRANSACTION ITEM ============ */}
      <Section
        title="TransactionItem"
        source="ui/TransactionItem"
        description="Dòng lịch sử giao dịch; số dương = tiền vào (màu success), số âm = tiền ra."
      >
        <div className={styles.mobileFrame}>
          <TransactionItem
            date="1/12/2026"
            name="Tran Bich Thao"
            reference="6633MCOBQ2FLNUAQ.DO TRA MY chuyen tien"
            amount={-200000}
          />
          <hr className={styles.divider} />
          <TransactionItem
            date="1/12/2026"
            name="BCH Cong Doan Congty"
            reference="6633MCOBQ2FLNUAQ.Thuong le"
            amount={500000}
          />
        </div>
      </Section>

      {/* ============ OTP INPUT + NUMPAD ============ */}
      <Section
        title="OtpInput · NumPad"
        source="ui/OtpInput · ui/NumPad"
        description="Ô PIN dạng ô rời (che số, dán/autofill được) và bàn phím số trong app. Bấm NumPad để nhập vào ô PIN đầu tiên."
      >
        <Row label="State">
          <Demo caption="nối với NumPad">
            <OtpInput aria-label="Mã PIN SmartOTP" value={pin} onValueChange={setPin} />
          </Demo>
          <Demo caption="focus (mô phỏng)">
            <OtpInput aria-label="PIN focus" defaultValue="12" data-focus="" />
          </Demo>
          <Demo caption="error">
            <OtpInput aria-label="PIN lỗi" defaultValue="123456" invalid />
          </Demo>
          <Demo caption="disabled">
            <OtpInput aria-label="PIN khoá" disabled />
          </Demo>
        </Row>
        <Row label="NumPad">
          <Demo caption="default">
            <NumPad className={styles.numPadDemo} onKeyPress={pressKey} />
          </Demo>
          <Demo caption="disabled">
            <NumPad className={styles.numPadDemo} onKeyPress={pressKey} disabled />
          </Demo>
        </Row>
      </Section>

      {/* ============ BOTTOM NAV (pattern) ============ */}
      <Section
        title="BottomNav"
        source="patterns/BottomNav"
        description="Thanh tab dưới cùng, vạch brand trên tab active, nút nổi featured cho Quét QR."
      >
        <div className={styles.mobileFrame}>
          <BottomNav items={NAV_ITEMS} value={tab} onValueChange={setTab} />
        </div>
      </Section>
    </div>
  );
}
