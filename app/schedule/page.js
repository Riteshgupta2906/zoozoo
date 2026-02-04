"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import toast from "react-hot-toast";
import {
  User,
  Briefcase,
  Settings,
  Upload,
  CheckCircle,
  Calendar,
  Brain,
  Mic,
  Volume2,
  Video,
  ChevronRight,
  ChevronDown,
  FileText,
  Mail,
  Clock,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const JsonPrimitive = ({ value }) => {
  let colorClass = "text-slate-700";
  if (typeof value === "string") colorClass = "text-green-600";
  else if (typeof value === "number") colorClass = "text-orange-600";
  else if (typeof value === "boolean") colorClass = "text-purple-600";
  else if (value === null) colorClass = "text-slate-400";

  return <span className={`${colorClass} font-mono`}>{JSON.stringify(value)}</span>;
};

const JsonNode = ({ label, value, level = 0, isLast = true }) => {
  const [isOpen, setIsOpen] = useState(true);
  const isObject = typeof value === "object" && value !== null;
  const isArray = Array.isArray(value);
  const isEmpty = isObject && Object.keys(value).length === 0;

  if (!isObject) {
    return (
      <div className="pl-4 font-mono text-sm leading-6">
        {label && <span className="text-blue-600 font-semibold">{label}: </span>}
        <JsonPrimitive value={value} />
        {!isLast && ","}
      </div>
    );
  }

  const handleToggle = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <div className="font-mono text-sm select-text">
       <div 
        className={`flex items-start cursor-pointer hover:bg-slate-50/50 rounded px-1 -ml-1 ${level > 0 ? "pl-4" : ""}`}
        onClick={handleToggle}
      >
        {/* Toggler */}
        <div className="mr-1 mt-1 text-slate-400 hover:text-slate-600 p-0.5 rounded-sm shrink-0">
          {!isEmpty && (
            <motion.div
              initial={false}
              animate={{ rotate: isOpen ? 90 : 0 }}
              transition={{ duration: 0.1 }}
            >
              <ChevronRight className="w-3 h-3" />
            </motion.div>
          )}
        </div>

        <div className="break-all">
          {label && <span className="text-blue-600 font-semibold">{label}: </span>}
          <span className="text-slate-500">{isArray ? "[" : "{"}</span>
          
          {(!isOpen && !isEmpty) && (
            <span className="text-slate-400 text-xs mx-2">
              {isArray ? `... ${value.length} items` : `... ${Object.keys(value).length} keys`}
            </span>
          )}

          {(isEmpty) && (
             <span className="text-slate-500">{isArray ? "]" : "}"}{!isLast && ","}</span>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && !isEmpty && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-l border-slate-200 ml-[1.1rem]">
              {Object.entries(value).map(([key, val], idx, arr) => (
                <JsonNode
                  key={key}
                  label={isArray ? null : `"${key}"`}
                  value={val}
                  level={level + 1}
                  isLast={idx === arr.length - 1}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {isOpen && !isEmpty && (
        <div className={`pl-${level > 0 ? "4" : "0"} ml-[1.3rem]`}>
            <span className="text-slate-500">{isArray ? "]" : "}"}{!isLast && ","}</span>
        </div>
      )}
    </div>
  );
};

  const getQuestions = (obj) => {
    if (!obj) return [];
    if (Array.isArray(obj)) return obj;
    if (obj && Array.isArray(obj.questions)) return obj.questions;
    return [];
  };

  export default function SchedulePage() {

  const [activeTab, setActiveTab] = useState("direct"); // 'direct' or 'so-based'
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    // Step 1: Candidate Info
    candidateName: "",
    candidateEmail: "",
    resume: null,
    
    // Step 2: Job Info
    jobDescription: "",
    aiQuestionnaire: "",
    scheduledDate: "",
    scheduledTime: "",
    
    // Step 3: Model Configuration
    llmModel: "GPT-4o",
    sttModel: "Whisper Large v3",
    ttsModel: "ElevenLabs Turbo v2",
    avatarEnabled: true,
  });

  const [jsonPreview, setJsonPreview] = useState(null);
  const [jsonError, setJsonError] = useState("");
  const [questionResponseTimes, setQuestionResponseTimes] = useState({}); // Map of index -> seconds

  // Effect to populate default response times when questions are loaded
  useEffect(() => {
    if (jsonPreview) {
      const questions = getQuestions(jsonPreview);
      if (questions.length > 0) {
        setQuestionResponseTimes(prev => {
          const newTimes = { ...prev };
          questions.forEach((_, idx) => {
            if (!newTimes[idx]) newTimes[idx] = 60; // Default 60s
          });
          return newTimes;
        });
      }
    }
  }, [jsonPreview]);



  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === "file") {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
      
      // Validate JSON for aiQuestionnaire
      if (name === "aiQuestionnaire") {
        validateAndPreviewJson(value);
      }
    }
  };

  const validateAndPreviewJson = (jsonString) => {
    if (!jsonString.trim()) {
      setJsonPreview(null);
      setJsonError("");
      return;
    }
    
    try {
      const parsed = JSON.parse(jsonString);
      setJsonPreview(parsed);
      setJsonError("");
    } catch (e) {
      setJsonPreview(null);
      setJsonError(e.message);
    }
  };

  const validateStep = (step) => {
    if (step === 1) {
      if (!formData.candidateName || !formData.candidateEmail) {
        toast.error("Please fill in all required fields");
        return false;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.candidateEmail)) {
        toast.error("Please enter a valid email address");
        return false;
      }
    }
    
    if (step === 2) {
      if (!formData.jobDescription || !formData.aiQuestionnaire) {
        toast.error("Please fill in all required fields");
        return false;
      }
      if (jsonError) {
        toast.error("Please fix JSON errors before proceeding");
        return false;
      }
      if (activeTab === "direct" && (!formData.scheduledDate || !formData.scheduledTime)) {
        toast.error("Please select date and time for scheduled interview");
        return false;
      }
    }
    
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;
    
    setLoading(true);

    try {
      const parsedJson = JSON.parse(formData.aiQuestionnaire);
      const questions = getQuestions(parsedJson);

      const payload = {
        candidateName: formData.candidateName,
        candidateEmail: formData.candidateEmail,
        jobDescription: formData.jobDescription,
        aiQuestionnaire: {
          questions: questions,
          responseTimes: questionResponseTimes, // Add response times to payload
          ...(Array.isArray(parsedJson) ? {} : parsedJson) // Preserve other top-level keys if object
        },
        llmModel: formData.llmModel,
        sttModel: formData.sttModel,
        ttsModel: formData.ttsModel,
        avatarEnabled: formData.avatarEnabled,
        interviewType: activeTab,
        scheduledDateTime: `${formData.scheduledDate}T${formData.scheduledTime}`,
      };

      const response = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to schedule");
      }

      toast.success("Interview scheduled successfully!");
      
      // Reset form
      setFormData({
        candidateName: "",
        candidateEmail: "",
        resume: null,
        jobDescription: "",
        aiQuestionnaire: "",
        scheduledDate: "",
        scheduledTime: "",
        llmModel: "GPT-4o",
        sttModel: "Whisper Large v3",
        ttsModel: "ElevenLabs Turbo v2",
        avatarEnabled: true,
      });
      setCurrentStep(1);
      setJsonPreview(null);
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // renderJsonTree removed in favor of JsonNode component


  const steps = [
    { number: 1, title: "Candidate Info", icon: User },
    { number: 2, title: "Job Details", icon: Briefcase },
    { number: 3, title: "Configuration", icon: Settings },
  ];

  return (
    <main className="pt-4 min-h-screen pb-8 ">
      <div className=" mx-auto">
        {/* Header - Centered with max-width */}
       

        {/* Tab Selection - Full width or separate container */}
        <div className="flex gap-8 mb-8 border-b border-slate-200 px-6">
          <button
            onClick={() => {
              setActiveTab("direct");
              setCurrentStep(1);
            }}
            className={`pb-3 px-2 font-semibold transition-all duration-200 ${
              activeTab === "direct"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Direct
          </button>
          <button
            onClick={() => {
              setActiveTab("so-based");
              setCurrentStep(1);
            }}
            className={`pb-3 px-2 font-semibold transition-all duration-200 ${
              activeTab === "so-based"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            SO Based
          </button>
        </div>

        {/* Content Container - With padding */}
        <div className="px-8">

        {/* SO Based Tab Content */}
        {activeTab === "so-based" && (
          <Card className="border-slate-200 shadow-lg">
            <CardContent className="p-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Settings className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  SO Based Interview
                </h3>
                <p className="text-slate-600">
                  This feature is coming soon. Stay tuned!
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Direct Tab Content */}
        {activeTab === "direct" && (
          <>
            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between max-w-2xl mx-auto">
                {steps.map((step, index) => {
                  const StepIcon = step.icon;
                  const isCompleted = currentStep > step.number;
                  const isActive = currentStep === step.number;
                  
                  return (
                    <div key={step.number} className="flex items-center flex-1">
                      <div className="flex flex-col items-center flex-1">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ${
                            isCompleted
                              ? "bg-blue-400 text-white"
                              : isActive
                              ? "bg-blue-500 text-white shadow-lg shadow-blue-200"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle className="w-6 h-6" />
                          ) : (
                            <StepIcon className="w-6 h-6" />
                          )}
                        </div>
                        <span
                          className={`mt-2 text-sm font-medium ${
                            isActive ? "text-blue-600" : "text-slate-600"
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>
                      {index < steps.length - 1 && (
                        <div
                          className={`h-1 flex-1 mx-4 rounded transition-all duration-200 ${
                            currentStep > step.number
                              ? "bg-blue-400"
                              : "bg-slate-200"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Form Card */}
            <Card className="border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl">
                  {currentStep === 1 && "Candidate Information"}
                  {currentStep === 2 && "Job Details & Questions"}
                  {currentStep === 3 && "Model Configuration"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit}>
                  {/* Step 1: Candidate Info */}
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="candidateName" className="flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-600" />
                          Candidate Name *
                        </Label>
                        <Input
                          id="candidateName"
                          name="candidateName"
                          placeholder="John Doe"
                          value={formData.candidateName}
                          onChange={handleChange}
                          required
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="candidateEmail" className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-blue-600" />
                          Candidate Email *
                        </Label>
                        <Input
                          id="candidateEmail"
                          name="candidateEmail"
                          type="email"
                          placeholder="john.doe@example.com"
                          value={formData.candidateEmail}
                          onChange={handleChange}
                          required
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="resume" className="flex items-center gap-2">
                          <Upload className="w-4 h-4 text-blue-600" />
                          Resume (Optional)
                        </Label>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
                          <Input
                            id="resume"
                            name="resume"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleChange}
                            className="hidden"
                          />
                          <label
                            htmlFor="resume"
                            className="cursor-pointer flex flex-col items-center gap-2"
                          >
                            <FileText className="w-8 h-8 text-slate-400" />
                            <span className="text-sm text-slate-600">
                              {formData.resume
                                ? formData.resume.name
                                : "Click to upload resume (PDF, DOC, DOCX)"}
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Job Info */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="jobDescription" className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-blue-600" />
                          Job Description *
                        </Label>
                        <textarea
                          id="jobDescription"
                          name="jobDescription"
                          className="flex min-h-[120px] w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter the job description, requirements, and responsibilities..."
                          value={formData.jobDescription}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      {/* AI Questionnaire with side-by-side layout */}
                      <div className="space-y-2">
                        <Label htmlFor="aiQuestionnaire" className="flex items-center gap-2">
                          <Brain className="w-4 h-4 text-blue-600" />
                          AI Questionnaire (JSON) *
                        </Label>
                        
                        <div className="flex gap-4 items-start">
                          {/* JSON Editor */}
                          <motion.div 
                            layout
                            className="space-y-2 flex-1 min-w-0"
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                          >
                            <div className="flex justify-between items-center">
                              <p className="text-xs text-slate-600 font-medium">Editor</p>
                              {!jsonPreview && formData.aiQuestionnaire && !jsonError && (
                                <span className="text-xs text-amber-600">Complete JSON to view preview</span>
                              )}
                            </div>
                            <textarea
                              id="aiQuestionnaire"
                              name="aiQuestionnaire"
                              className={`flex min-h-[350px] w-full rounded-lg border ${
                                jsonError ? "border-rose-300" : "border-slate-300"
                              } bg-white px-4 py-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all`}
                              placeholder='{"questions": ["Tell me about yourself", "What are your strengths?"]}'
                              value={formData.aiQuestionnaire}
                              onChange={handleChange}
                              required
                            />
                            {jsonError && (
                              <div className="text-xs text-rose-600 bg-rose-50 p-2 rounded flex items-start gap-2">
                                <span>⚠️</span> 
                                <span className="font-mono">{jsonError}</span>
                              </div>
                            )}
                          </motion.div>

                          {/* JSON Preview */}
                          <AnimatePresence>
                            {jsonPreview && (
                              <motion.div 
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: "50%", opacity: 1 }}
                                exit={{ width: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                className="space-y-2 overflow-hidden"
                              >
                                <p className="text-xs text-slate-600 font-medium whitespace-nowrap">Preview</p>
                                <div className="h-[350px] bg-slate-50 border border-slate-200 rounded-lg p-1 overflow-hidden">
                                  <div className="bg-white rounded h-full overflow-y-auto p-4 custom-scrollbar">
                                    <JsonNode value={jsonPreview} />
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Question Configuration Table */}
                        {jsonPreview && (
                          <div className="mt-6 transition-all duration-300 ease-in-out">
                             {(() => {
                               const questions = getQuestions(jsonPreview);
                               return questions.length > 0 ? (
                               <div className="border rounded-lg overflow-hidden border-slate-200 shadow-sm bg-white animate-in fade-in slide-in-from-bottom-4 duration-500">
                                 <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-blue-600" />
                                    <h3 className="font-semibold text-sm text-slate-800">
                                      Question Configuration
                                    </h3>
                                 </div>
                                 <Table>
                                   <TableHeader>
                                     <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                                       <TableHead className="w-[80px]">Sr No.</TableHead>
                                       <TableHead>Question</TableHead>
                                       <TableHead className="w-[180px]">Response Time</TableHead>
                                     </TableRow>
                                   </TableHeader>
                                   <TableBody>
                                     {questions.map((qItem, idx) => {
                                       const questionText = typeof qItem === 'object' && qItem !== null 
                                         ? (qItem.question || qItem.text || qItem.title || JSON.stringify(qItem)) 
                                         : String(qItem);
                                         
                                       return (
                                       <TableRow key={idx}>
                                         <TableCell className="font-medium text-slate-600">#{idx + 1}</TableCell>
                                         <TableCell>
                                           <div className="group relative w-full max-w-lg">
                                               <TooltipProvider>
                                                 <Tooltip>
                                                   <TooltipTrigger asChild>
                                                     <div className="truncate cursor-help text-sm text-slate-700 font-medium max-w-[400px]">
                                                       {questionText}
                                                     </div>
                                                   </TooltipTrigger>
                                                   <TooltipContent className="max-w-md bg-white text-slate-900 p-3 rounded shadow-xl text-xs border border-slate-200">
                                                     <p>{questionText}</p>
                                                   </TooltipContent>
                                                  </Tooltip>
                                                </TooltipProvider>
                                           </div>
                                         </TableCell>
                                         <TableCell>
                                           <Select
                                             value={String(questionResponseTimes[idx] || 60)}
                                             onValueChange={(val) => 
                                               setQuestionResponseTimes(prev => ({ ...prev, [idx]: parseInt(val) }))
                                             }
                                           >
                                             <SelectTrigger className="w-[140px] h-8 bg-slate-50 border-slate-200 focus:ring-blue-500">
                                               <SelectValue placeholder="Time" />
                                             </SelectTrigger>
                                             <SelectContent>
                                               <SelectItem value="30">30 seconds</SelectItem>
                                               <SelectItem value="45">45 seconds</SelectItem>
                                               <SelectItem value="60">60 seconds</SelectItem>
                                               <SelectItem value="120">120 seconds</SelectItem>
                                             </SelectContent>
                                           </Select>
                                         </TableCell>
                                       </TableRow>
                                       );
                                     })}
                                   </TableBody>
                                 </Table>
                               </div>
                             ) : (
                               <div className="flex items-center gap-2 p-4 text-sm text-amber-600 bg-amber-50 rounded-lg border border-amber-200">
                                 <Info className="w-4 h-4 shrink-0" />
                                 <p>Add a <code className="font-mono font-bold bg-amber-100 px-1 rounded">questions</code> array or use a simple list to configure response times.</p>
                               </div>
                             );
                            })()}
                          </div>
                        )}

                      </div>

                      {/* Scheduled Date/Time */}
                      <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="space-y-2">
                          <Label htmlFor="scheduledDate" className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-600" />
                            Schedule Date *
                          </Label>
                          <Input
                            id="scheduledDate"
                            name="scheduledDate"
                            type="date"
                            value={formData.scheduledDate}
                            onChange={handleChange}
                            required
                            className="h-11"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="scheduledTime" className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-600" />
                            Schedule Time *
                          </Label>
                          <Input
                            id="scheduledTime"
                            name="scheduledTime"
                            type="time"
                            value={formData.scheduledTime}
                            onChange={handleChange}
                            required
                            className="h-11"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Model Configuration */}
                  {currentStep === 3 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="llmModel" className="flex items-center gap-2">
                          <Brain className="w-4 h-4 text-blue-600" />
                          Language Model (LLM)
                        </Label>
                        <select
                          id="llmModel"
                          name="llmModel"
                          value={formData.llmModel}
                          onChange={handleChange}
                          className="w-full h-11 px-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm font-medium"
                        >
                          <option>GPT-4o</option>
                          <option>GPT-4 Turbo</option>
                          <option>Claude 3.5 Sonnet</option>
                          <option>Claude 3 Opus</option>
                          <option>Gemini 1.5 Pro</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="sttModel" className="flex items-center gap-2">
                          <Mic className="w-4 h-4 text-rose-500" />
                          Speech-to-Text (STT)
                        </Label>
                        <select
                          id="sttModel"
                          name="sttModel"
                          value={formData.sttModel}
                          onChange={handleChange}
                          className="w-full h-11 px-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-400 focus:border-transparent bg-white text-sm font-medium"
                        >
                          <option>Whisper Large v3</option>
                          <option>Whisper Medium</option>
                          <option>Azure Speech</option>
                          <option>Google Speech-to-Text</option>
                          <option>Deepgram Nova-2</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ttsModel" className="flex items-center gap-2">
                          <Volume2 className="w-4 h-4 text-sky-500" />
                          Text-to-Speech (TTS)
                        </Label>
                        <select
                          id="ttsModel"
                          name="ttsModel"
                          value={formData.ttsModel}
                          onChange={handleChange}
                          className="w-full h-11 px-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent bg-white text-sm font-medium"
                        >
                          <option>ElevenLabs Turbo v2</option>
                          <option>ElevenLabs Multilingual v2</option>
                          <option>Azure Neural TTS</option>
                          <option>Google WaveNet</option>
                          <option>Amazon Polly Neural</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
                        <input
                          id="avatarEnabled"
                          name="avatarEnabled"
                          type="checkbox"
                          checked={formData.avatarEnabled}
                          onChange={handleChange}
                          className="w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                        />
                        <label
                          htmlFor="avatarEnabled"
                          className="flex items-center gap-2 text-slate-700 font-medium cursor-pointer flex-1"
                        >
                          <Video className="w-4 h-4 text-amber-600" />
                          Enable Avatar for this Interview
                        </label>
                      </div>

                      {/* Configuration Summary */}
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                        <h3 className="font-semibold text-slate-800 mb-3">
                          Configuration Summary
                        </h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-slate-600">Interview Type:</span>
                            <span className="font-medium text-slate-800 capitalize">
                              {activeTab}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Candidate:</span>
                            <span className="font-medium text-slate-800">
                              {formData.candidateName || "N/A"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">LLM Model:</span>
                            <span className="font-medium text-slate-800">
                              {formData.llmModel}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-600">Avatar:</span>
                            <span className="font-medium text-slate-800">
                              {formData.avatarEnabled ? "Enabled" : "Disabled"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex gap-3 mt-8 pt-6 border-t border-slate-200">
                    {currentStep > 1 && (
                      <Button
                        type="button"
                        onClick={handleBack}
                        variant="outline"
                        className="flex-1"
                      >
                        Back
                      </Button>
                    )}
                    {currentStep < 3 ? (
                      <Button
                        type="button"
                        onClick={handleNext}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        {loading ? "Creating..." : "Create Interview"}
                        <CheckCircle className="w-4 h-4 ml-1" />
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </>
        )}
        </div>
      </div>
    </main>
  );
}