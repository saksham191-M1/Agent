const fs = require('fs');
const path = require('path');

const jobsDir = path.resolve(__dirname, '..', 'jobs');
const dirs = fs.readdirSync(jobsDir).filter(f => {
  try {
    return fs.statSync(path.join(jobsDir, f)).isDirectory();
  } catch(e) {
    return false;
  }
});

const renders = [];

for (const d of dirs) {
  const mp4 = path.join(jobsDir, d, 'out', 'raw.mp4');
  if (fs.existsSync(mp4)) {
    const stat = fs.statSync(mp4);
    let template = 'Unknown';
    let archetype = 'Unknown';
    let brandName = d;
    
    const sbPath = path.join(jobsDir, d, 'storyboard.json');
    if (fs.existsSync(sbPath)) {
      try {
        const sb = JSON.parse(fs.readFileSync(sbPath, 'utf8'));
        template = sb.selected_template || sb.template || template;
      } catch(e){}
    }
    const osbPath = path.join(jobsDir, d, 'storyboard.opus.json');
    if (template === 'Unknown' && fs.existsSync(osbPath)) {
      try {
        const osb = JSON.parse(fs.readFileSync(osbPath, 'utf8'));
        template = osb.selected_template || osb.template || template;
      } catch(e){}
    }
    const sceneIndexPath = path.join(jobsDir, d, 'scenes', 'index.tsx');
    if (fs.existsSync(sceneIndexPath)) {
      const code = fs.readFileSync(sceneIndexPath, 'utf8');
      const match = code.match(/archetype=["']([^"']+)["']/);
      if (match) archetype = match[1];
    }
    const brandPath = path.join(jobsDir, d, 'brand.json');
    if (fs.existsSync(brandPath)) {
      try {
        const b = JSON.parse(fs.readFileSync(brandPath, 'utf8'));
        brandName = b.name || brandName;
      } catch(e){}
    }
    renders.push({jobId: d, brandName, template, archetype, time: stat.mtime});
  }
}

renders.sort((a,b) => b.time - a.time);
console.log(JSON.stringify(renders.slice(0, 15), null, 2));
