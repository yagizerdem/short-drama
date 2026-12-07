"use client"

import { useCallback, useState } from 'react';
import { ReactFlow, MiniMap, Controls, Background, addEdge } from '@xyflow/react';
import '@xyflow/react/style.css';
import Toolbar, { type NodeKind, type Tool } from './components/toolbar';

const initialNodes = [
  { id: '1', position: { x: 0, y: 0 }, data: { label: '1' } },
  { id: '2', position: { x: 0, y: 100 }, data: { label: '2' } },
];


const initialEdges = [{ id: 'e1-2', source: '1', target: '2' }];

export default function Workflow() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [tool, setTool] = useState<Tool>('select');

  const onConnect = useCallback((params: any) => setEdges((eds) => addEdge(params, eds)), [setEdges]);
  const onNodesChange = useCallback((changes: any) => setNodes(nds => changes.applyTo(nds)), []);
  const onEdgesChange = useCallback((changes:any) => setEdges(eds => changes.applyTo(eds)), []);
  const onAddNode = useCallback((kind: NodeKind) => setNodes(nds => [
    ...nds,
    { id: crypto.randomUUID(), position: { x: nds.length * 40, y: nds.length * 40 }, data: { label: kind } },
  ]), []);


  return <div className='w-full h-full'>
       <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      panOnDrag={tool === 'hand'}
      selectionOnDrag={tool === 'select'}
    >
      <MiniMap />
      <Controls />
      <Background />
      <Toolbar tool={tool} onToolChange={setTool} onAddNode={onAddNode} />
    </ReactFlow>
  </div>
}
