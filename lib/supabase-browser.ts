import { createClient } from "@supabase/supabase-js";

// These public defaults identify the HKFitness project in browser builds.
const storeUrl = "https://pwipbjkeudawdteblpbt.supabase.co";
const storeKey = "sb_publishable_bfg_E0_D7H7eCoRg7G_83A_DTcoV6hi";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || storeUrl;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || (url === storeUrl ? storeKey : undefined);
export const supabase = key ? createClient(url, key) : null;
