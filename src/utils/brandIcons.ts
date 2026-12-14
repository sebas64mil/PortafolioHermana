import type { IconType } from 'react-icons'
import {
  FaBehance,
  FaEnvelope,
  FaFacebookF,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileWord,
  FaInstagram,
  FaLink,
  FaLinkedinIn,
  FaPhone,
  FaTiktok,
  FaVimeoV,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { SiBlender, SiDavinciresolve, SiProtools } from 'react-icons/si'
import {
  TbBrandAdobeAfterEffect,
  TbBrandAdobeIllustrator,
  TbBrandAdobePhotoshop,
  TbBrandAdobePremiere,
  TbBrandFigma,
} from 'react-icons/tb'
import type { ContactContent, ToolSymbol } from '../types/content'

/** Iconos de React Icons para los tiquetes; también alimentan el editor. */
export const toolIcons: Record<
  ToolSymbol,
  { label: string; Icon: IconType; color: string }
> = {
  davinciResolve: { label: 'DaVinci Resolve', Icon: SiDavinciresolve, color: '#62b8f0' },
  premierePro: { label: 'Adobe Premiere Pro', Icon: TbBrandAdobePremiere, color: '#ea77ff' },
  proTools: { label: 'Pro Tools', Icon: SiProtools, color: '#7acb10' },
  word: { label: 'Microsoft Word', Icon: FaFileWord, color: '#4f8fe8' },
  excel: { label: 'Microsoft Excel', Icon: FaFileExcel, color: '#2fb574' },
  powerpoint: { label: 'Microsoft PowerPoint', Icon: FaFilePowerpoint, color: '#e8724a' },
  photoshop: { label: 'Adobe Photoshop', Icon: TbBrandAdobePhotoshop, color: '#31a8ff' },
  illustrator: { label: 'Adobe Illustrator', Icon: TbBrandAdobeIllustrator, color: '#ff9a00' },
  afterEffects: { label: 'Adobe After Effects', Icon: TbBrandAdobeAfterEffect, color: '#9999ff' },
  figma: { label: 'Figma', Icon: TbBrandFigma, color: '#f5e5e8' },
  blender: { label: 'Blender', Icon: SiBlender, color: '#f5792a' },
}

export const socialIcons: Record<string, { label: string; Icon: IconType }> = {
  instagram: { label: 'Instagram', Icon: FaInstagram },
  linkedin: { label: 'LinkedIn', Icon: FaLinkedinIn },
  behance: { label: 'Behance', Icon: FaBehance },
  email: { label: 'Correo', Icon: FaEnvelope },
  phone: { label: 'Teléfono', Icon: FaPhone },
  whatsapp: { label: 'WhatsApp', Icon: FaWhatsapp },
  youtube: { label: 'YouTube', Icon: FaYoutube },
  vimeo: { label: 'Vimeo', Icon: FaVimeoV },
  tiktok: { label: 'TikTok', Icon: FaTiktok },
  facebook: { label: 'Facebook', Icon: FaFacebookF },
  x: { label: 'X (Twitter)', Icon: FaXTwitter },
  link: { label: 'Enlace genérico', Icon: FaLink },
}

export function getSocialIcon(item: ContactContent['items'][number]): IconType {
  const chosen = socialIcons[item.network || item.id]
  if (chosen) return chosen.Icon
  if (item.href.startsWith('mailto:')) return FaEnvelope
  if (item.href.startsWith('tel:')) return FaPhone
  return FaLink
}
