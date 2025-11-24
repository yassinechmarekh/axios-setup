export type PersonalInfoType = {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  website?: string;
  profession: string;
  image: {
    url: string;
    publicId: string;
  };
};

export type ExperinceType = {
  _id: Types.ObjectId;
  company: string;
  position: string;
  start_date: Date;
  end_date?: Date;
  description: string;
  is_current: boolean;
};

export type EducationType = {
  _id: Types.ObjectId;
  institution: string;
  degree: string;
  field: string;
  graduation_date: Date;
};

export type ProjectType = {
  _id: Types.ObjectId;
  name: string;
  type: string;
  description: string;
};

export type TemplateType = "classic" | "minimal" | "modern" | "minimal-image";

export type ResumeType = {
  _id: string;
  userId: string;
  title: string;
  public: boolean;
  template: TemplateType;
  accent_color: string;
  personal_info: PersonalInfoType;
  professional_summary: string;
  education: EducationType[];
  experience: ExperinceType[];
  project: ProjectType[];
  skills: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type UserType = {
    _id: string;
    username: string;
    email: string;
}

export type ActionResponseType = {
  success: boolean;
  message: string;
  redirectTo?: string;
}