import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface IdTokenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  botId: number;
  clubName: string;
  existingTokens?: {
    accessToken?: string | null;
    duid?: string | null;
    idfa?: string | null;
    tokenName?: string | null;
    snuid?: string | null;
    email?: string | null;
    deviceToken?: string | null;
  };
}

export default function IdTokenDialog({
  open,
  onOpenChange,
  botId,
  clubName,
  existingTokens,
}: IdTokenDialogProps) {
  const { toast } = useToast();
  const [jsonInput, setJsonInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [parsedData, setParsedData] = useState<{
    accessToken: string;
    duid: string;
    idfa: string;
    tokenName: string;
    snuid: string;
    email: string;
    deviceToken: string;
  }>({
    accessToken: existingTokens?.accessToken || "",
    duid: existingTokens?.duid || "",
    idfa: existingTokens?.idfa || "",
    tokenName: existingTokens?.tokenName || "",
    snuid: existingTokens?.snuid || "",
    email: existingTokens?.email || "",
    deviceToken: existingTokens?.deviceToken || "",
  });

  useEffect(() => {
    if (open) {
      setParsedData({
        accessToken: existingTokens?.accessToken || "",
        duid: existingTokens?.duid || "",
        idfa: existingTokens?.idfa || "",
        tokenName: existingTokens?.tokenName || "",
        snuid: existingTokens?.snuid || "",
        email: existingTokens?.email || "",
        deviceToken: existingTokens?.deviceToken || "",
      });
      setJsonInput("");
    }
  }, [botId, open, existingTokens]);

  const handleParseJson = () => {
    try {
      const data = JSON.parse(jsonInput);
      setParsedData({
        accessToken: data.AT || "",
        duid: data.duid || "",
        idfa: data.idfa || "",
        tokenName: data.name || "",
        snuid: data.snuid || "",
        email: data.email || "",
        deviceToken: data.DT || "",
      });
      toast({
        title: "JSON Parsed",
        description: "Fields have been extracted successfully.",
      });
    } catch (error) {
      toast({
        title: "Parse Error",
        description: "Invalid JSON format. Please check your input.",
        variant: "destructive",
      });
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/bot-connections/${botId}/tokens`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsedData),
      });

      if (!response.ok) {
        throw new Error("Failed to save tokens");
      }

      toast({
        title: "Success",
        description: "ID tokens saved successfully.",
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/bot-connections"] });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save ID tokens. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/bot-connections/${botId}/tokens`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accessToken: null,
          duid: null,
          idfa: null,
          tokenName: null,
          snuid: null,
          email: null,
          deviceToken: null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to clear tokens");
      }

      setParsedData({
        accessToken: "",
        duid: "",
        idfa: "",
        tokenName: "",
        snuid: "",
        email: "",
        deviceToken: "",
      });
      setJsonInput("");

      toast({
        title: "Success",
        description: "ID tokens cleared successfully.",
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/bot-connections"] });
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear ID tokens. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>ID Token Credentials</DialogTitle>
          <DialogDescription>
            Manage ID token credentials for <strong>{clubName}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="json-input">Paste JSON Data</Label>
            <Textarea
              id="json-input"
              placeholder='Paste your JSON here (e.g., {"AT": "...", "duid": "...", ...})'
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="min-h-[120px] font-mono text-sm"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={handleParseJson}
              disabled={!jsonInput.trim()}
            >
              Parse JSON
            </Button>
          </div>

          <div className="border-t pt-4">
            <h4 className="text-sm font-medium mb-3">Extracted Fields</h4>
            <div className="grid gap-3">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="accessToken" className="text-right text-xs">
                  Access Token (AT)
                </Label>
                <Input
                  id="accessToken"
                  value={parsedData.accessToken}
                  onChange={(e) =>
                    setParsedData({ ...parsedData, accessToken: e.target.value })
                  }
                  className="col-span-3 font-mono text-xs"
                  placeholder="Not set"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="duid" className="text-right text-xs">
                  DUID
                </Label>
                <Input
                  id="duid"
                  value={parsedData.duid}
                  onChange={(e) =>
                    setParsedData({ ...parsedData, duid: e.target.value })
                  }
                  className="col-span-3 font-mono text-xs"
                  placeholder="Not set"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="idfa" className="text-right text-xs">
                  IDFA
                </Label>
                <Input
                  id="idfa"
                  value={parsedData.idfa}
                  onChange={(e) =>
                    setParsedData({ ...parsedData, idfa: e.target.value })
                  }
                  className="col-span-3 font-mono text-xs"
                  placeholder="Not set"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tokenName" className="text-right text-xs">
                  Name
                </Label>
                <Input
                  id="tokenName"
                  value={parsedData.tokenName}
                  onChange={(e) =>
                    setParsedData({ ...parsedData, tokenName: e.target.value })
                  }
                  className="col-span-3 text-xs"
                  placeholder="Not set"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="snuid" className="text-right text-xs">
                  SNUID
                </Label>
                <Input
                  id="snuid"
                  value={parsedData.snuid}
                  onChange={(e) =>
                    setParsedData({ ...parsedData, snuid: e.target.value })
                  }
                  className="col-span-3 font-mono text-xs"
                  placeholder="Not set"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right text-xs">
                  Email
                </Label>
                <Input
                  id="email"
                  value={parsedData.email}
                  onChange={(e) =>
                    setParsedData({ ...parsedData, email: e.target.value })
                  }
                  className="col-span-3 text-xs"
                  placeholder="Not set"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="deviceToken" className="text-right text-xs">
                  Device Token (DT)
                </Label>
                <Input
                  id="deviceToken"
                  value={parsedData.deviceToken}
                  onChange={(e) =>
                    setParsedData({ ...parsedData, deviceToken: e.target.value })
                  }
                  className="col-span-3 font-mono text-xs"
                  placeholder="Not set"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:gap-0">
          <Button
            type="button"
            variant="destructive"
            onClick={handleClear}
            disabled={isLoading}
          >
            Clear All
          </Button>
          <div className="flex-1" />
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Tokens"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
