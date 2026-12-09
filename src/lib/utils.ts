import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export const money = (amount: number) => "EGP " + new Intl.NumberFormat("en-EG").format(amount);
export const percent = (value: number) => new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 }).format(value);
export const number = (value: number) => new Intl.NumberFormat("en").format(value);
export const day = (value: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
