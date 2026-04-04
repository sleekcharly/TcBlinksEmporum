import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Utility function to conditionally merge Tailwind CSS classes cleanly.
 * It combines clsx and tailwind-merge to avoid conflicting classes.
 * 
 * @param {...ClassValue[]} inputs - An array of class values, objects, or arrays.
 * @returns {string} The merged string of Tailwind classes.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
