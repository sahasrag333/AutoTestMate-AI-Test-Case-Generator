import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd'

function TestStepsTable({ tcIndex, steps, onUpdateStep, onDeleteStep, onAddStep, onDragEnd }) {
  return (
    <div className="mt-4">
      <button className="btn btn-success" type="button" onClick={() => onAddStep(tcIndex)}>
        Add Step
      </button>

      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-700/70">
        <DragDropContext onDragEnd={onDragEnd}>
          <table className="min-w-[860px] w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100/90 text-left dark:bg-slate-800/80">
                <th className="p-2">⋮⋮</th>
                <th className="p-2">Step #</th>
                <th className="p-2">Step Description</th>
                <th className="p-2">Expected Result</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>

            <Droppable droppableId={`steps-${tcIndex}`}>
              {(provided, snapshot) => (
                <tbody ref={provided.innerRef} {...provided.droppableProps} className={snapshot.isDraggingOver ? 'bg-blue-50/80 dark:bg-blue-950/20' : ''}>
                  {steps.map((step, stepIndex) => (
                    <Draggable key={step.id} draggableId={`tc-${tcIndex}-step-${stepIndex}`} index={stepIndex}>
                      {(dragProvided, dragSnapshot) => (
                        <tr
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          style={dragProvided.draggableProps.style}
                          className={dragSnapshot.isDragging ? 'bg-white shadow-xl dark:bg-slate-900' : 'bg-transparent'}
                        >
                          <td className="border p-2 align-top dark:border-slate-700" {...dragProvided.dragHandleProps}>⋮⋮</td>
                          <td className="border p-2 align-top dark:border-slate-700">
                            <textarea className="field-area min-h-[44px] !p-2" value={step.stepNum} onChange={(e) => onUpdateStep(tcIndex, stepIndex, 'stepNum', e.target.value)} />
                          </td>
                          <td className="border p-2 align-top dark:border-slate-700">
                            <textarea className="field-area min-h-[80px] !p-2" value={step.stepDesc} onChange={(e) => onUpdateStep(tcIndex, stepIndex, 'stepDesc', e.target.value)} />
                          </td>
                          <td className="border p-2 align-top dark:border-slate-700">
                            <textarea className="field-area min-h-[80px] !p-2" value={step.expectedResult} onChange={(e) => onUpdateStep(tcIndex, stepIndex, 'expectedResult', e.target.value)} />
                          </td>
                          <td className="border p-2 align-top dark:border-slate-700">
                            <button className="btn btn-danger !px-2 !py-2 text-[11px]" type="button" onClick={() => onDeleteStep(tcIndex, stepIndex)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </tbody>
              )}
            </Droppable>
          </table>
        </DragDropContext>
      </div>
    </div>
  )
}

export default TestStepsTable
