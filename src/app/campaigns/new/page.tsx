"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  User,
  MapPin,
  Calendar,
  Building2,
  FileText,
  Loader2,
  CheckCircle2,
  Phone,
  Hash,
  Package,
  Clock,
  Truck,
  Send,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function NewCampaignPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    const formData = new FormData(e.currentTarget);
    const data = {
      dealerName: formData.get("dealerName") as string,
      dealerContactName: formData.get("dealerContactName") as string,
      dealerContactEmail: formData.get("dealerContactEmail") as string,
      eventStartDate: formData.get("eventStartDate") as string,
      eventEndDate: formData.get("eventEndDate") as string,
      eventLocation: formData.get("eventLocation") as string,
      dealerAddress: formData.get("dealerAddress") as string,
      dealerPhone: formData.get("dealerPhone") as string,
      mailHouseEmail: formData.get("mailHouseEmail") as string,
      mailPieceType: formData.get("mailPieceType") as string,
      totalPieceCount: formData.get("totalPieceCount") as string,
      mailDrop1Date: formData.get("mailDrop1Date") as string,
      mailDrop1Qty: formData.get("mailDrop1Qty") as string,
      mailDrop2Date: formData.get("mailDrop2Date") as string,
      mailDrop2Qty: formData.get("mailDrop2Qty") as string,
      insurancePrizes: formData.get("insurancePrizes") as string,
      businessHoursWeekday: formData.get("businessHoursWeekday") as string,
      businessHoursSaturday: formData.get("businessHoursSaturday") as string,
      callCenterNumber: formData.get("callCenterNumber") as string,
      notes: formData.get("notes") as string,
    };

    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "Failed to create campaign");
        setIsSubmitting(false);
        return;
      }

      setSuccess(`Campaign ${result.campaignId} created successfully!`);
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch {
      setError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 border border-teal/20">
              <FileText className="h-5 w-5 text-teal" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                New Campaign
              </h1>
              <p className="text-xs text-muted-foreground">
                This kicks off the full direct mail workflow
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 animate-fade-up" style={{ animationDelay: "100ms" }}>

          {/* ─── Section 1: Dealer Info ─── */}
          <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="h-4 w-4 text-teal/60" />
              <h2 className="text-sm font-semibold text-foreground">Dealership Info</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="dealerName" className="text-xs text-muted-foreground mb-1 block">Dealer Name *</Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="dealerName" name="dealerName" placeholder="Michigan City Ford" required className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="dealerContactName" className="text-xs text-muted-foreground mb-1 block">Contact Name *</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="dealerContactName" name="dealerContactName" placeholder="John Smith" required className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="dealerContactEmail" className="text-xs text-muted-foreground mb-1 block">Contact Email *</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="dealerContactEmail" name="dealerContactEmail" type="email" placeholder="john@dealership.com" required className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="dealerPhone" className="text-xs text-muted-foreground mb-1 block">Dealer Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="dealerPhone" name="dealerPhone" type="tel" placeholder="219.879.5381" className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
              <div className="col-span-2">
                <Label htmlFor="dealerAddress" className="text-xs text-muted-foreground mb-1 block">Dealer Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="dealerAddress" name="dealerAddress" placeholder="3930 Franklin Street, Michigan City, IN 46360" className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
            </div>
          </div>

          {/* ─── Section 2: Event Details ─── */}
          <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-4 w-4 text-teal/60" />
              <h2 className="text-sm font-semibold text-foreground">Event Details</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="eventStartDate" className="text-xs text-muted-foreground mb-1 block">Event Start Date *</Label>
                <Input id="eventStartDate" name="eventStartDate" type="date" required className="bg-background border-border/60 text-sm" />
              </div>
              <div>
                <Label htmlFor="eventEndDate" className="text-xs text-muted-foreground mb-1 block">Event End Date</Label>
                <Input id="eventEndDate" name="eventEndDate" type="date" className="bg-background border-border/60 text-sm" />
              </div>
              <div className="col-span-2">
                <Label htmlFor="eventLocation" className="text-xs text-muted-foreground mb-1 block">Event Location / Market *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="eventLocation" name="eventLocation" placeholder="Michigan City, IN" required className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="businessHoursWeekday" className="text-xs text-muted-foreground mb-1 block">Weekday Hours</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="businessHoursWeekday" name="businessHoursWeekday" placeholder="10am - 7pm" className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="businessHoursSaturday" className="text-xs text-muted-foreground mb-1 block">Saturday Hours</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="businessHoursSaturday" name="businessHoursSaturday" placeholder="10am - 6pm" className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
              <div className="col-span-2">
                <Label htmlFor="callCenterNumber" className="text-xs text-muted-foreground mb-1 block">Call Center Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="callCenterNumber" name="callCenterNumber" placeholder="TBD" className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
            </div>
          </div>

          {/* ─── Section 3: Mail Piece Details ─── */}
          <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Package className="h-4 w-4 text-teal/60" />
              <h2 className="text-sm font-semibold text-foreground">Mail Piece & Drops</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="mailPieceType" className="text-xs text-muted-foreground mb-1 block">Mail Piece Type</Label>
                <select
                  id="mailPieceType"
                  name="mailPieceType"
                  defaultValue="11x17 Half Fold with Pull Tab"
                  className="flex h-9 w-full rounded-md border border-border/60 bg-background px-3 py-1 text-sm text-foreground"
                >
                  <option>11x17 Half Fold with Pull Tab</option>
                  <option>11x17 Half Fold</option>
                  <option>9x12 Flat</option>
                  <option>6x11 Postcard</option>
                  <option>8.5x11 Letter</option>
                </select>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="totalPieceCount" className="text-xs text-muted-foreground mb-1 block">Total Piece Count</Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input id="totalPieceCount" name="totalPieceCount" type="number" placeholder="50000" className="pl-9 bg-background border-border/60 text-sm" />
                </div>
              </div>
            </div>

            {/* Mail drops */}
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                Mail Drops Schedule
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="mailDrop1Date" className="text-xs text-muted-foreground mb-1 block">Drop 1 Date</Label>
                  <Input id="mailDrop1Date" name="mailDrop1Date" type="date" className="bg-background border-border/60 text-sm" />
                </div>
                <div>
                  <Label htmlFor="mailDrop1Qty" className="text-xs text-muted-foreground mb-1 block">Drop 1 Qty</Label>
                  <Input id="mailDrop1Qty" name="mailDrop1Qty" type="number" placeholder="20000" className="bg-background border-border/60 text-sm" />
                </div>
                <div>
                  <Label htmlFor="mailDrop2Date" className="text-xs text-muted-foreground mb-1 block">Drop 2 Date</Label>
                  <Input id="mailDrop2Date" name="mailDrop2Date" type="date" className="bg-background border-border/60 text-sm" />
                </div>
                <div>
                  <Label htmlFor="mailDrop2Qty" className="text-xs text-muted-foreground mb-1 block">Drop 2 Qty</Label>
                  <Input id="mailDrop2Qty" name="mailDrop2Qty" type="number" placeholder="30000" className="bg-background border-border/60 text-sm" />
                </div>
              </div>
            </div>

            <div className="col-span-2">
              <Label htmlFor="insurancePrizes" className="text-xs text-muted-foreground mb-1 block">Insurance / Prizes</Label>
              <Input id="insurancePrizes" name="insurancePrizes" placeholder="$35,000 cash, $5,000 cash, (10) $1,000 cash + $5 giveaway premium" className="bg-background border-border/60 text-sm" />
            </div>
          </div>

          {/* ─── Section 4: Mail House Routing ─── */}
          <div className="rounded-xl border border-border/60 bg-card p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Truck className="h-4 w-4 text-teal/60" />
              <h2 className="text-sm font-semibold text-foreground">Mail House</h2>
            </div>
            <div>
              <Label htmlFor="mailHouseEmail" className="text-xs text-muted-foreground mb-1 block">Mail House Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input id="mailHouseEmail" name="mailHouseEmail" type="email" defaultValue="Kent@automail1.com" required className="pl-9 bg-background border-border/60 text-sm" />
              </div>
            </div>
            <div className="rounded-lg bg-surface border border-border/40 px-4 py-3 space-y-2">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Email Routing
              </p>
              <div className="flex items-start gap-2 text-xs text-muted-foreground">
                <Send className="h-3 w-3 mt-0.5 text-blue-400/60 shrink-0" />
                <div>
                  <span className="text-foreground font-medium">Ad Form</span> (blank template)
                  <span className="text-muted-foreground/60"> → </span>
                  Dealer Contact
                  <span className="text-muted-foreground/40"> CC: Danette, Nate</span>
                </div>
              </div>
              <div className="flex items-start gap-2 text-xs text-muted-foreground">
                <Send className="h-3 w-3 mt-0.5 text-violet-400/60 shrink-0" />
                <div>
                  <span className="text-foreground font-medium">Campaign Details</span>
                  <span className="text-muted-foreground/60"> → </span>
                  Mail House
                  <span className="text-muted-foreground/40"> CC: Dara, Danette, Nate</span>
                </div>
              </div>
            </div>
          </div>

          {/* ─── Notes ─── */}
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <Label htmlFor="notes" className="text-xs text-muted-foreground mb-1.5 block">
              Notes / Special Instructions
            </Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Any special requirements for this campaign..."
              rows={3}
              className="bg-background border-border/60 text-sm resize-none"
            />
          </div>

          {/* What happens next */}
          <div className="rounded-lg border border-teal/10 bg-teal/[0.03] px-4 py-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="text-teal font-medium">What happens next:</span>{" "}
              Claude AI will create Drive folders, set up GHL pipeline, send the blank Ad Form template
              to the dealer, send the Campaign Detail Form to the mail house (Kent + Dara), and create
              calendar milestones — all automatically.
            </p>
          </div>

          {/* Error / Success */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3">
              <p className="text-xs text-red-400">{error}</p>
            </div>
          )}
          {success && (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <p className="text-xs text-emerald-400">{success}</p>
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 bg-teal text-background font-semibold hover:bg-teal/90 hover:shadow-[0_0_24px_rgba(45,212,191,0.2)] disabled:opacity-50 transition-all gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Launching Campaign...
              </>
            ) : (
              <>
                Launch Campaign
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </main>
    </div>
  );
}
