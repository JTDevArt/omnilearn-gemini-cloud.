import test from 'node:test';
import assert from 'node:assert/strict';
import {studyContext,invalidateChapter,validStudyOutput} from '../public/study-context.js';
import {progressMetrics} from '../public/progress-metrics.js';
import {dashboardMetrics} from '../public/dashboard-metrics.js';

const chapter = {id:'a|1',title:'Water',explanation:'Water evaporates.',sourceReferences:['[Page 2]']};
const source = {id:'s',version:2,activeChapter:chapter.id,text:'Whole document',
  journey:{chapters:[chapter,{id:'b',title:'Wind',explanation:'Moving air.'}]},
  practiceDrafts:{'a|1':'Private draft'},notes:'Private note'};

test('study material contains only selected chapter fields and literal references',()=>{
  for (const task of ['summary','cards','quiz','map','podcast','note-editor']) {
    const context=studyContext(source,task);
    assert.equal(context.material,'Water\n\nWater evaporates.\n\n[Page 2]');
    assert.equal(context.suffix,':chapter:a%7C1:1');
    assert.equal(studyContext({...source,studyScope:'document'},task).suffix,'');
  }
  assert.equal(studyContext(source,'translate').material,undefined);
  assert.equal(studyContext({...source,activeChapter:'b'},'summary').title,'Wind');
  assert.equal(studyContext({...source,journey:{chapters:[{...chapter,studyRevision:2}]}},'quiz').suffix,':chapter:a%7C1:2');
});

test('retire only affected chapter results and count each active deck once',()=>{
  const card={front:'Question',back:'Answer'};
  const reviews={'["Question","Answer"]':{reviews:2,dueAt:2000}};
  const s={...source,generated:{
    a:{chapterId:'a|1',deck:[card],reviews},
    b:{chapterId:'b',deck:[card],reviews:{}},
    doc:{markdown:'Document summary'},
  }};
  const before=progressMetrics([s],{},1000);
  assert.equal(before.cardsDue,1);
  assert.equal(before.cardsReviewed,2);
  assert.equal(dashboardMetrics([s],{},{},1000).reviewSourceId,'s');
  const next={...s,...invalidateChapter(s,chapter)};
  assert.deepEqual(Object.keys(next.generated),['b','doc']);
  assert.deepEqual(next.archivedArtifacts[0].generated.a.reviews,reviews);
  assert.deepEqual(next.practiceDrafts,source.practiceDrafts);
  assert.equal(Object.keys(s.generated).length,3);
});

test('invalid answer keys, repeated cards and dangling edges cannot replace usable results',()=>{
  const valid=(task,structuredData,type)=>Boolean(validStudyOutput(task,{result:'Fixture',structuredData},type));
  const card={front:'Term',back:'Meaning'};
  assert.equal(valid('cards',{cards:[card,{...card,front:' TERM '}]}),false);
  assert.equal(valid('quiz',{type:'quiz',questions:[{question:'Question?',correctAnswer:'E',options:{A:'a',B:'b',C:'c',D:'d'},correctExplanation:'Explanation'}]},'multiple'),false);
  const map={centralTopic:'Water',branches:[{title:'Cycle',subconcepts:[]}]};
  assert.equal(valid('map',map),true);
  assert.equal(valid('map',{...map,relationships:[{from:'Water',to:'Missing',relation:'has'}]}),false);
});
