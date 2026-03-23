export const getRole = (email) => {
  const editors = [
    "admin@creovator.com", 
    "editor1@creovator.com", 
    "editor2@creovator.com"
  ];

  const viewers = [
    "viewer1@creovator.com", 
    "viewer2@creovator.com", 
    "viewer3@creovator.com"
  ];

  if (editors.includes(email)) return 'EDITOR';
  if (viewers.includes(email)) return 'VIEWER';
  
  return null; 
};