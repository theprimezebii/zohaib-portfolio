from typing import List, Dict
from pydantic import BaseModel, Field

class SkillGroup(BaseModel):
    category: str
    items: List[str] = []

class ProjectItem(BaseModel):
    title: str
    description: str
    tech: List[str] = []
    live_url: str = ""
    github_url: str = ""
    link: str = ""
    image_base64: str = ""
    published: bool = True

class BlogPostItem(BaseModel):
    slug: str = ""
    title: str
    summary: str = ""
    content: str = ""
    tags: List[str] = []
    date: str = ""
    image_base64: str = ""
    published: bool = True

class ExperienceItem(BaseModel):
    role: str
    company: str
    period: str
    details: str

class CertificationItem(BaseModel):
    title: str
    issuer: str
    year: str = ""
    link: str = ""
    image_base64: str = ""

class EducationItem(BaseModel):
    degree: str
    institution: str
    period: str
    details: str = ""

class ProfileData(BaseModel):
    full_name: str = ""
    tagline: str = ""
    bio: str = ""
    location: str = ""
    email: str = ""
    github: str = ""
    linkedin: str = ""
    resume_url: str = ""
    avatar_base64: str = ""
    skills: List[str] = []
    skill_groups: List[SkillGroup] = []
    projects: List[ProjectItem] = []
    blog_posts: List[BlogPostItem] = []
    experience: List[ExperienceItem] = []
    certifications: List[CertificationItem] = []
    education: List[EducationItem] = []
    visible_sections: Dict[str, bool] = {}

class AuthPayload(BaseModel):
    username: str = Field(..., min_length=3, max_length=32)
    password: str = Field(..., min_length=4, max_length=128)

class DatabaseConfigPayload(BaseModel):
    mongo_uri: str = Field(..., min_length=10)

class ContactMessagePayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=120)
    reason: str = Field(..., min_length=2, max_length=100)
    message: str = Field(..., min_length=5, max_length=2000)

class AssistantQuery(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)
