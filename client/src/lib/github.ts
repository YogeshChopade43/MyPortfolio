import { GitHubProject, GitHubUser } from "@/types/github";

const GITHUB_USERNAME = "YogeshChopade43";

export async function getGitHubProjects(): Promise<GitHubProject[]> {
  const response = await fetch(`/api/github?endpoint=projects`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch GitHub projects: ${response.statusText}`);
  }
  
  const repos: GitHubProject[] = await response.json();
  
  // Filter to only include the Projects repository contents
  const projectsRepo = repos.find(repo => repo.name === "Projects");
  
  if (!projectsRepo) {
    // If no specific Projects repo, return the first 6 most updated repos
    return repos.slice(0, 6).map(repo => ({
      ...repo,
      language: repo.language || "Python",
    }));
  }

  // Get the contents of the Projects repository directly from GitHub
  const contentsResponse = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/Projects/contents`);
  
  if (!contentsResponse.ok) {
    // Fallback to regular repos if Projects repo contents can't be fetched
    return repos.slice(0, 6).map(repo => ({
      ...repo,
      language: repo.language || "Python",
    }));
  }
  
  const contents = await contentsResponse.json();
  
  // Filter out directories (projects) and create project objects
  const projects: GitHubProject[] = contents
    .filter((item: any) => item.type === "dir")
    .map((item: any) => ({
      id: item.sha,
      name: item.name,
      full_name: `${GITHUB_USERNAME}/Projects/${item.name}`,
      html_url: `https://github.com/${GITHUB_USERNAME}/Projects/tree/main/${encodeURIComponent(item.name)}`,
      description: null,
      created_at: projectsRepo.created_at,
      updated_at: projectsRepo.updated_at,
      pushed_at: projectsRepo.pushed_at,
      stargazers_count: projectsRepo.stargazers_count,
      forks_count: projectsRepo.forks_count,
      language: "Python",
      homepage: null,
    }));
  
  return projects;
}

export async function getGitHubUser(): Promise<GitHubUser> {
  const response = await fetch(`/api/github?endpoint=user`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch GitHub user: ${response.statusText}`);
  }
  
  return response.json();
}
