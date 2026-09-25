type RouteCardProps = {
    duration: number;
    steps: RouteStep[];
};
type RouteStep = {
    mode: string;
    line?: string;
    duration: number; 
}
export default function RouteCard(props:RouteCardProps) {
    return (
        <div className="mt-8 border border-gray-200 text-black rounded-xl p-6">
            <h2 className="font-bold">Recommended route</h2>
        <p className="text-2xl font-bold mt-2 mb-5"> {props.duration} minutes </p>
        <div className="space-y-3">
        {props.steps.map((step,index) =>
            <p  key={index}>{step.mode === "walk" && (
                <span>
                    Walk
                </span>
            )
            } {step.mode === "subway" && (
                <span> {step.line} Train
                </span>
        )} {step.mode === "bus" && (
                <span> {step.line} Bus
                </span>
        )}  - {step.duration} minutes</p>
            )}
            </div>
        </div>
    );
}