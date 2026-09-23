type RouteCardProps = {
    duration: number;
};
export default function RouteCard(props:RouteCardProps) {
    return (
        <div>
        <h2> {props.duration} minutes </h2>
        </div>
    );
}