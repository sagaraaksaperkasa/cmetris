"use client";

import { Grid } from "antd";
import {
  Button,
  Card,
  Col,
  EnvironmentOutlined,
  Flex,
  Form,
  Input,
  MailOutlined,
  PhoneOutlined,
  Row,
  Select,
  SendOutlined,
  Text,
  Title,
} from "@/components/Antd";
import { site } from "@/config/site";
import { toInternationalPhoneDigits } from "@/lib/phone";
import { design } from "@/theme/themeConfig";
import styles from "./Contact.module.css";

type ConsultationFormValues = {
  fullName: string;
  whatsapp: string;
  category: string;
  message: string;
};

const projectCategories = [
  "Hunian / Rumah",
  "Apartemen",
  "Kantor / Komersial",
  "Custom Furnitur",
  "Lainnya",
].map((label) => ({ label, value: label }));

const contactItems = [
  {
    icon: <EnvironmentOutlined aria-hidden="true" />,
    title: "Studio Kemang",
    description: site.contact.address,
  },
  {
    icon: <PhoneOutlined aria-hidden="true" />,
    title: "WhatsApp & Telepon",
    description: site.contact.phone,
  },
  {
    icon: <MailOutlined aria-hidden="true" />,
    title: "Email & Jam Operasional",
    description: `${site.contact.email} · ${site.contact.hours}`,
  },
];

export default function Contact() {
  const screens = Grid.useBreakpoint();

  const handleSubmit = (values: ConsultationFormValues) => {
    const message = [
      `Halo ${site.name}, saya ingin konsultasi proyek interior.`,
      "",
      `Nama Lengkap: ${values.fullName}`,
      `Nomor WhatsApp: ${values.whatsapp}`,
      `Kategori Proyek: ${values.category}`,
      `Pesan: ${values.message}`,
    ].join("\n");
    const recipient = toInternationalPhoneDigits(site.contact.phone);

    window.location.assign(
      `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`,
    );
  };

  return (
    <Flex
      component="section"
      vertical
      id="kontak"
      aria-labelledby="contact-title"
      className={styles.section}
    >
      <Flex className={styles.container}>
        <Row
          gutter={[screens.xl ? design.gapExtraLarge : 0, design.gapExtraLarge]}
          align="top"
          className={styles.content}
        >
          <Col xs={24} xl={10}>
            <Flex vertical gap="large" className={styles.contactInfo}>
              <Flex vertical gap="small">
                <Title level={2} id="contact-title" className={styles.title}>
                  Hubungi Studio {site.name}
                </Title>
                <Text className={styles.intro}>
                  Kirimkan detail kebutuhan ruang Anda atau kunjungi studio kami untuk diskusi
                  langsung bersama tim arsitek interior.
                </Text>
              </Flex>
              <Flex vertical gap="large">
                {contactItems.map((item) => (
                  <Flex key={item.title} align="center" gap="middle">
                    <Flex
                      align="center"
                      justify="center"
                      aria-hidden="true"
                      className={styles.iconBox}
                    >
                      {item.icon}
                    </Flex>
                    <Flex vertical gap="small">
                      <Text strong className={styles.itemTitle}>
                        {item.title}
                      </Text>
                      <Text className={styles.itemDescription}>{item.description}</Text>
                    </Flex>
                  </Flex>
                ))}
              </Flex>
            </Flex>
          </Col>
          <Col xs={24} xl={14}>
            <Card className={styles.formPanel} styles={{ body: { padding: design.gapExtraLarge } }}>
              <Form<ConsultationFormValues>
                layout="vertical"
                requiredMark={false}
                initialValues={{ category: projectCategories[0].value }}
                onFinish={handleSubmit}
              >
                <Row gutter={[design.gapMedium, design.gapSmall]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="Nama Lengkap"
                      name="fullName"
                      rules={[
                        { required: true, whitespace: true, message: "Nama lengkap wajib diisi." },
                      ]}
                    >
                      <Input
                        size="large"
                        autoComplete="name"
                        placeholder="Contoh: Andi Saputra"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="Nomor WhatsApp"
                      name="whatsapp"
                      rules={[
                        {
                          required: true,
                          whitespace: true,
                          message: "Nomor WhatsApp wajib diisi.",
                        },
                      ]}
                    >
                      <Input
                        size="large"
                        type="tel"
                        autoComplete="tel"
                        placeholder="0812-xxxx-xxxx"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      label="Kategori Proyek"
                      name="category"
                      rules={[{ required: true, message: "Pilih kategori proyek." }]}
                    >
                      <Select size="large" options={projectCategories} />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      label="Pesan Singkat"
                      name="message"
                      rules={[
                        { required: true, whitespace: true, message: "Pesan singkat wajib diisi." },
                      ]}
                    >
                      <Input.TextArea
                        size="large"
                        rows={3}
                        placeholder="Ceritakan luas ruangan, lokasi, atau rencana jadwal pengerjaan..."
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Flex justify="flex-end" className={styles.submitRow}>
                      <Button
                        type="primary"
                        htmlType="submit"
                        icon={<SendOutlined aria-hidden="true" />}
                        className={styles.submitButton}
                      >
                        Kirim Pesan Konsultasi
                      </Button>
                    </Flex>
                  </Col>
                </Row>
              </Form>
            </Card>
          </Col>
        </Row>
      </Flex>
    </Flex>
  );
}
