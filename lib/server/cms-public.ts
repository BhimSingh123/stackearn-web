import {
  repoGetPublicBundle,
  repoGetPublishedBlogBySlug,
  repoGetPublishedBlogs,
  repoGetPublishedIndustries,
  repoGetPublishedIndustryBySlug,
  repoGetPublishedPageBySlug,
  repoGetPublishedProjectBySlug,
  repoGetPublishedProjects,
  repoGetPublishedServiceBySlug,
  repoGetPublishedServices,
  repoGetPublishedTeamMembers,
  repoGetPublishedTestimonials,
} from './mongo-repo';

export async function getPublicNavigationAndFooter() {
  return repoGetPublicBundle();
}

export async function getPublishedServices() {
  return repoGetPublishedServices();
}

export async function getPublishedServiceBySlug(slug: string) {
  return repoGetPublishedServiceBySlug(slug);
}

export async function getPublishedIndustries() {
  return repoGetPublishedIndustries();
}

export async function getPublishedIndustryBySlug(slug: string) {
  return repoGetPublishedIndustryBySlug(slug);
}

export async function getPublishedProjects() {
  return repoGetPublishedProjects();
}

export async function getPublishedProjectBySlug(slug: string) {
  return repoGetPublishedProjectBySlug(slug);
}

export async function getPublishedBlogs() {
  return repoGetPublishedBlogs();
}

export async function getPublishedBlogBySlug(slug: string) {
  return repoGetPublishedBlogBySlug(slug);
}

export async function getPublishedTeamMembers() {
  return repoGetPublishedTeamMembers();
}

export async function getPublishedTestimonials() {
  return repoGetPublishedTestimonials();
}

export async function getPublishedPageBySlug(slug: string) {
  return repoGetPublishedPageBySlug(slug);
}

