import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/animated-table";
import { Shield, Download, Plus, Loader2, Save, GitBranch } from "lucide-react";
import { exportToExcel } from "@/utils/exportToExcel";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import RiskBowTieDiagram from "./RiskBowTieDiagram";
import ExportableBowTieDiagram from "./ExportableBowTieDiagram";

interface Hazard {
  activity: string;
  potential_hazard: string;
  unmitigated_likelihood: number;
  unmitigated_severity: number;
  unmitigated_risk_rate: number;
  recommended_control: string;
  controlled_likelihood: number;
  controlled_severity: number;
  controlled_risk_rate: number;
  // Legacy fields for Bow Tie compatibility
  description?: string;
  existing_controls?: string;
  proposed_controls?: string;
  consequences?: string;
}

interface RiskResultsProps {
  data: {
    hazards: Hazard[];
  };
  activityTitle?: string;
  activityDescription?: string;
  activityType?: string;
  location?: string;
  onNewHazards?: (newHazards: Hazard[]) => void;
  assessmentId?: string;
  onAssessmentSaved?: (id: string) => void;
}

// Get risk level based on Orascom HSE-P-04 matrix
const getRiskLevel = (riskRate: number): string => {
  if (riskRate >= 15) return 'high';
  if (riskRate >= 8) return 'medium';
  return 'low';
};

const getRiskLevelLabel = (riskRate: number): string => {
  if (riskRate >= 15) return 'HIGH';
  if (riskRate >= 8) return 'MEDIUM';
  return 'LOW';
};

const isHighRisk = (riskRate: number): boolean => {
  return riskRate >= 15;
};

const getRiskBadgeVariant = (level: string) => {
  switch (level) {
    case 'high':
      return 'destructive';
    case 'medium':
      return 'default';
    default:
      return 'secondary';
  }
};

const getRiskCellColor = (riskRate: number): string => {
  if (riskRate >= 15) return 'bg-destructive/20 text-destructive font-bold';
  if (riskRate >= 8) return 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 font-semibold';
  return 'bg-green-500/20 text-green-700 dark:text-green-400';
};

export const RiskResults = ({ 
  data, 
  activityTitle = 'Risk Assessment',
  activityDescription,
  activityType,
  location,
  onNewHazards,
  assessmentId,
  onAssessmentSaved
}: RiskResultsProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentAssessmentId, setCurrentAssessmentId] = useState<string | undefined>(assessmentId);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    setCurrentAssessmentId(assessmentId);
  }, [assessmentId]);

  const handleSave = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please log in to save your assessment.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const assessmentData = {
        title: activityTitle,
        description: activityDescription,
        activity_type: activityType,
        location: location,
        hazards: data.hazards as any,
        user_id: user.id,
        updated_at: new Date().toISOString(),
      };

      if (currentAssessmentId) {
        const { error } = await supabase
          .from('risk_assessments')
          .update(assessmentData)
          .eq('id', currentAssessmentId);

        if (error) throw error;
        toast({
          title: "Saved",
          description: "Risk assessment updated successfully.",
        });
      } else {
        const { data: savedData, error } = await supabase
          .from('risk_assessments')
          .insert(assessmentData)
          .select('id')
          .single();

        if (error) throw error;
        setCurrentAssessmentId(savedData.id);
        onAssessmentSaved?.(savedData.id);
        toast({
          title: "Saved",
          description: "Risk assessment saved successfully.",
        });
      }
    } catch (error) {
      console.error('Error saving assessment:', error);
      toast({
        title: "Error",
        description: "Failed to save assessment.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    try {
      exportToExcel(data.hazards, activityTitle);
      toast({
        title: "Export Successful",
        description: "Risk assessment exported to Excel (F-HSE-001 format).",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Failed to export to Excel.",
        variant: "destructive",
      });
    }
  };

  const handleGenerateNewHazards = async () => {
    if (!activityDescription || !activityType || !location) {
      toast({
        title: "Missing Information",
        description: "Cannot generate new hazards without activity details.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const existingDescriptions = data.hazards.map(h => h.potential_hazard).join('; ');
      
      const { data: newData, error } = await supabase.functions.invoke('assess-risk', {
        body: { 
          title: activityTitle,
          description: activityDescription,
          activity_type: activityType,
          location: location,
          existing_hazards: existingDescriptions,
          generate_new: true
        }
      });

      if (error) throw error;
      if (newData.error) throw new Error(newData.error);

      if (onNewHazards && newData.hazards) {
        onNewHazards(newData.hazards);
        toast({
          title: "New Hazards Generated",
          description: `Identified ${newData.hazards.length} additional hazards.`,
        });
      }
    } catch (error) {
      console.error('Error generating new hazards:', error);
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate new hazards.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Mobile card view for results
  const MobileResultCard = ({ hazard, index }: { hazard: Hazard; index: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="bg-card border border-border/50 rounded-lg p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">#{index + 1}</span>
        <Badge variant={getRiskBadgeVariant(getRiskLevel(hazard.unmitigated_risk_rate))} className="text-xs">
          {getRiskLevelLabel(hazard.unmitigated_risk_rate)} ({hazard.unmitigated_risk_rate})
        </Badge>
      </div>
      
      <div>
        <span className="text-xs text-muted-foreground font-medium">Activity</span>
        <p className="text-sm font-medium text-foreground">{hazard.activity}</p>
      </div>

      <div>
        <span className="text-xs text-muted-foreground font-medium">Potential Hazard</span>
        <p className="text-sm text-foreground">{hazard.potential_hazard}</p>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center bg-muted/30 rounded-lg p-2">
        <div>
          <span className="text-xs text-muted-foreground block">L</span>
          <span className="font-bold text-sm">{hazard.unmitigated_likelihood}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">S</span>
          <span className="font-bold text-sm">{hazard.unmitigated_severity}</span>
        </div>
        <div className={`rounded ${getRiskCellColor(hazard.unmitigated_risk_rate)}`}>
          <span className="text-xs block">R</span>
          <span className="font-bold text-sm">{hazard.unmitigated_risk_rate}</span>
        </div>
      </div>

      <div className="border-t border-border/50 pt-3">
        <div className="flex items-start gap-2">
          <Shield className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <div>
            <span className="text-xs text-muted-foreground font-medium">Recommended Control</span>
            <p className="text-sm whitespace-pre-wrap">{hazard.recommended_control}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center bg-green-500/10 rounded-lg p-2">
        <div>
          <span className="text-xs text-muted-foreground block">L</span>
          <span className="font-bold text-sm">{hazard.controlled_likelihood}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">S</span>
          <span className="font-bold text-sm">{hazard.controlled_severity}</span>
        </div>
        <div className={`rounded ${getRiskCellColor(hazard.controlled_risk_rate)}`}>
          <span className="text-xs block">R</span>
          <span className="font-bold text-sm">{hazard.controlled_risk_rate}</span>
        </div>
      </div>

      {isHighRisk(hazard.unmitigated_risk_rate) && (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full mt-2 text-xs gap-1.5">
              <GitBranch className="h-3 w-3" />
              View Bow Tie Diagram
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Bow Tie Diagram - Hazard #{index + 1}</DialogTitle>
            </DialogHeader>
            <ExportableBowTieDiagram title={hazard.potential_hazard} hazardId={`Hazard_${index + 1}`}>
              <RiskBowTieDiagram 
                hazard={{
                  description: hazard.potential_hazard,
                  existing_controls: '',
                  proposed_controls: hazard.recommended_control,
                  consequences: `Activity: ${hazard.activity}`,
                  who_might_be_harmed: '',
                  risk_level: getRiskLevelLabel(hazard.unmitigated_risk_rate),
                }} 
                index={index} 
              />
            </ExportableBowTieDiagram>
          </DialogContent>
        </Dialog>
      )}
    </motion.div>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">Risk Assessment Register</h2>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">F-HSE-001</span>
            {data.hazards.length} hazard{data.hazards.length !== 1 ? 's' : ''} identified
          </p>
        </div>
        <div className="grid grid-cols-3 sm:flex gap-2 sm:gap-3">
          <Button 
            onClick={handleSave}
            disabled={isSaving}
            variant="outline"
            size="sm"
            className="gap-1.5 sm:gap-2 text-xs sm:text-sm border-primary/20 hover:bg-primary/10 hover:border-primary/40 transition-all"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
            <span className="hidden sm:inline">{currentAssessmentId ? 'Update' : 'Save'}</span>
          </Button>
          <Button 
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="gap-1.5 sm:gap-2 text-xs sm:text-sm border-primary/20 hover:bg-primary/10 hover:border-primary/40 transition-all"
          >
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button 
            onClick={handleGenerateNewHazards}
            disabled={isGenerating}
            size="sm"
            className="gap-1.5 sm:gap-2 text-xs sm:text-sm bg-primary hover:bg-primary/90 transition-all"
          >
            {isGenerating ? (
              <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
            <span className="hidden sm:inline">Generate 10 More</span>
          </Button>
        </div>
      </div>

      {/* Mobile card view */}
      <div className="sm:hidden space-y-3">
        {data.hazards.map((hazard, index) => (
          <MobileResultCard key={index} hazard={hazard} index={index} />
        ))}
      </div>

      {/* Desktop table view - F-HSE-001 format */}
      <div className="hidden sm:block border border-border/50 rounded-lg overflow-hidden shadow-elevated bg-card/50 backdrop-blur-sm">
        <div className="overflow-x-auto">
          <div className="max-h-[70vh] overflow-y-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow className="border-b border-primary/20">
                  <TableHead rowSpan={2} className="w-[60px] text-center border-r border-border/50 bg-primary/5 text-primary font-bold">#</TableHead>
                  <TableHead rowSpan={2} className="min-w-[180px] border-r border-border/50 bg-primary/5 text-primary font-bold">Activity</TableHead>
                  <TableHead rowSpan={2} className="min-w-[250px] border-r border-border/50 bg-primary/5 text-primary font-bold">Potential Hazards</TableHead>
                  <TableHead colSpan={3} className="text-center border-r border-border/50 bg-destructive/10 text-destructive font-bold">Unmitigated Risk</TableHead>
                  <TableHead rowSpan={2} className="min-w-[350px] border-r border-border/50 bg-primary/5 text-primary font-bold">Recommended Control</TableHead>
                  <TableHead colSpan={3} className="text-center bg-green-500/10 text-green-700 dark:text-green-400 font-bold">Risk after Control</TableHead>
                  <TableHead rowSpan={2} className="w-[80px] bg-primary/5 text-primary font-bold text-center">Actions</TableHead>
                </TableRow>
                <TableRow className="border-b border-primary/10">
                  <TableHead className="w-[50px] text-center border-r border-border/50 bg-destructive/5 text-destructive font-semibold">L</TableHead>
                  <TableHead className="w-[50px] text-center border-r border-border/50 bg-destructive/5 text-destructive font-semibold">S</TableHead>
                  <TableHead className="w-[50px] text-center border-r border-border/50 bg-destructive/5 text-destructive font-semibold">R</TableHead>
                  <TableHead className="w-[50px] text-center border-r border-border/50 bg-green-500/5 text-green-700 dark:text-green-400 font-semibold">L</TableHead>
                  <TableHead className="w-[50px] text-center border-r border-border/50 bg-green-500/5 text-green-700 dark:text-green-400 font-semibold">S</TableHead>
                  <TableHead className="w-[50px] text-center bg-green-500/5 text-green-700 dark:text-green-400 font-semibold">R</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.hazards.map((hazard, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="border-b border-border/50 transition-all hover:bg-primary/5"
                  >
                    <TableCell className="text-center font-bold text-primary border-r border-border/50">{index + 1}</TableCell>
                    <TableCell className="font-medium border-r border-border/50">{hazard.activity}</TableCell>
                    <TableCell className="border-r border-border/50">{hazard.potential_hazard}</TableCell>
                    <TableCell className="text-center font-semibold border-r border-border/50">{hazard.unmitigated_likelihood}</TableCell>
                    <TableCell className="text-center font-semibold border-r border-border/50">{hazard.unmitigated_severity}</TableCell>
                    <TableCell className={`text-center border-r border-border/50 ${getRiskCellColor(hazard.unmitigated_risk_rate)}`}>
                      {hazard.unmitigated_risk_rate}
                    </TableCell>
                    <TableCell className="border-r border-border/50">
                      <div className="flex items-start gap-2">
                        <Shield className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <span className="text-sm whitespace-pre-wrap">{hazard.recommended_control}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-semibold border-r border-border/50">{hazard.controlled_likelihood}</TableCell>
                    <TableCell className="text-center font-semibold border-r border-border/50">{hazard.controlled_severity}</TableCell>
                    <TableCell className={`text-center ${getRiskCellColor(hazard.controlled_risk_rate)}`}>
                      {hazard.controlled_risk_rate}
                    </TableCell>
                    <TableCell className="text-center">
                      {isHighRisk(hazard.unmitigated_risk_rate) && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1">
                              <GitBranch className="h-3 w-3" />
                              Bow Tie
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
                            <DialogHeader>
                              <DialogTitle>Bow Tie Diagram - Hazard #{index + 1}</DialogTitle>
                            </DialogHeader>
                            <ExportableBowTieDiagram title={hazard.potential_hazard} hazardId={`Hazard_${index + 1}`}>
                              <RiskBowTieDiagram 
                                hazard={{
                                  description: hazard.potential_hazard,
                                  existing_controls: '',
                                  proposed_controls: hazard.recommended_control,
                                  consequences: `Activity: ${hazard.activity}`,
                                  who_might_be_harmed: '',
                                  risk_level: getRiskLevelLabel(hazard.unmitigated_risk_rate),
                                }} 
                                index={index} 
                              />
                            </ExportableBowTieDiagram>
                          </DialogContent>
                        </Dialog>
                      )}
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Risk Matrix Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
        <span className="font-medium">Risk Levels (HSE-P-04):</span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-green-500/30"></span>
          LOW (1-6)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-yellow-500/30"></span>
          MEDIUM (8-12)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-destructive/30"></span>
          HIGH (15-25)
        </span>
        <span className="ml-auto">L = Likelihood | S = Severity | R = Risk Rate (L × S)</span>
      </div>
    </div>
  );
};