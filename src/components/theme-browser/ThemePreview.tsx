"use client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export function ThemePreview() {
  return (
    <div className="w-full max-w-[640px] mx-auto">
      <div className="flex flex-wrap items-start gap-4">
        <Button>Get Started</Button>
        <Button variant="outline">Learn More</Button>
        <Badge>New</Badge>
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Component Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This card, button, and badge reflect the active theme&apos;s CSS variables.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
